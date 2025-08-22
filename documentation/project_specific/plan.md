Schema — full table list (DDL + notes)

Implementation choices / notes:

User roles are handled with a user_roles table (flexible, multi-role).

Social interactions are animal-centric. Users follow animals only.

Streaks = one record per owner update (daily/periodic). Each streak record can have its own likes/views—so you can show per-streak engagement.

AnimalSaleHistory is immutable and only created by the system after commission confirmation.

We include both event-level tables (likes/views) and aggregated counters (in animals and animal_stats) for fast listing queries. Keep aggregated counters updated by triggers/worker jobs.

1) users
CREATE TABLE users (
  user_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           VARCHAR(150) NOT NULL,
  email          VARCHAR(200) UNIQUE,
  phone          VARCHAR(30),
  password_hash  TEXT,
  avatar_url     TEXT,
  bio            TEXT,
  role           VARCHAR(20) CHECK (role IN ('buyer','owner','seller','vet','admin')) DEFAULT 'buyer', -- primary role for quick checks
  country        VARCHAR(80) DEFAULT 'Pakistan',
  created_at     TIMESTAMPTZ DEFAULT now(),
  updated_at     TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_users_email ON users(email);

2) user_roles (flexible multi-role)
CREATE TABLE user_roles (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID REFERENCES users(user_id) ON DELETE CASCADE,
  role           VARCHAR(20) CHECK (role IN ('buyer','owner','seller','vet','admin')),
  is_active      BOOLEAN DEFAULT TRUE,
  activated_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, role)
);
CREATE INDEX idx_user_roles_user ON user_roles(user_id);

Role flow notes:
- A new user is a 'buyer' by default via users.role and has an entry in user_roles('buyer').
- When a user lists an animal, grant role 'seller' by inserting into user_roles if not present and optionally update users.role to 'seller' for primary-role UX.
- Owners who add animals are tracked via animals.owner_id and should have 'owner' in user_roles; assigning 'seller' happens upon listing for sale.
- Vets are assigned 'vet' by an admin or verification process.
- Admins retain 'admin' and should remain unique and restricted.

3) owners
CREATE TABLE owners (
  owner_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_owners_user ON owners(user_id);

4) sellers (seller must be an owner)
CREATE TABLE sellers (
  user_id     UUID PRIMARY KEY REFERENCES owners(user_id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT now()
);

5) animals (owned by owners only)

(holds core animal record + aggregated counters & last streak info)

CREATE TABLE animals (
  animal_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id        UUID REFERENCES owners(user_id) ON DELETE CASCADE, -- only owners can add animals
  name                 VARCHAR(120),
  type                 VARCHAR(50) CHECK (type IN ('cow','buffalo','goat','sheep','horse','dog','cat','poultry','other')),
  breed                VARCHAR(120),
  gender               VARCHAR(10) CHECK (gender IN ('male','female','unknown')),
  age_years            INT,
  color                VARCHAR(60),
  weight_kg            DECIMAL(8,2),
  price                DECIMAL(12,2),
  status               VARCHAR(20) CHECK (status IN ('not_for_sale','for_sale','sold')) DEFAULT 'not_for_sale',
  price_currency       VARCHAR(10) DEFAULT 'PKR',
  avatar_url           TEXT, -- visible avatar / skin
  metadata             JSONB, -- birth_city, birth_date, parents etc.
  is_featured          BOOLEAN DEFAULT FALSE,
  is_vet_verified      BOOLEAN DEFAULT FALSE,
  last_health_check    DATE,

  -- aggregated counters (kept in sync by triggers/worker)
  like_count           INT DEFAULT 0,
  view_count           INT DEFAULT 0,
  follower_count       INT DEFAULT 0,

  -- streak helpers (current streak info)
  current_streak_count INT DEFAULT 0,
  last_streak_date     DATE,

  created_at           TIMESTAMPTZ DEFAULT now(),
  updated_at           TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_animals_owner ON animals(owner_user_id);
CREATE INDEX idx_animals_status ON animals(status);
CREATE INDEX idx_animals_type ON animals(type);

4) animal_media (images/videos)
CREATE TABLE animal_media (
  media_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id     UUID REFERENCES animals(animal_id) ON DELETE CASCADE,
  url           TEXT NOT NULL,
  media_type    VARCHAR(20) CHECK (media_type IN ('image','video','other')),
  sort_order    INT DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_animal_media_animal ON animal_media(animal_id);

5) streaks (one record per owner update; used to compute streaks)
CREATE TABLE streaks (
  streak_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id     UUID REFERENCES animals(animal_id) ON DELETE CASCADE,
  owner_id      UUID REFERENCES users(user_id) ON DELETE SET NULL, -- who posted the update
  streak_date   DATE NOT NULL,   -- date of the update (owner local date)
  content_type  VARCHAR(20) CHECK (content_type IN ('image','video','text')),
  content_url   TEXT,            -- optional single-media url or JSON in animal_media
  caption       TEXT,
  created_at    TIMESTAMPTZ DEFAULT now(),

  -- aggregated counters for the streak item (fast reads)
  like_count    INT DEFAULT 0,
  view_count    INT DEFAULT 0
);
CREATE UNIQUE INDEX ux_streaks_animal_date ON streaks(animal_id, streak_date); -- one streak/day per animal
CREATE INDEX idx_streaks_animal ON streaks(animal_id);


Note on streak logic: when owner adds a streaks row for date = today, system will increment animals.current_streak_count (if previous streak date was yesterday) or reset accordingly. You can maintain current_streak_count with a DB trigger or a small worker process. See snippet below for computing current streak (conceptual).

6) streak_likes & 7) streak_views (per-user records)
CREATE TABLE streak_likes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  streak_id     UUID REFERENCES streaks(streak_id) ON DELETE CASCADE,
  user_id       UUID REFERENCES users(user_id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ DEFAULT now(),
  UNIQUE(streak_id, user_id)
);
CREATE INDEX idx_streak_likes_streak ON streak_likes(streak_id);

CREATE TABLE streak_views (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  streak_id     UUID REFERENCES streaks(streak_id) ON DELETE CASCADE,
  user_id       UUID REFERENCES users(user_id) NULL, -- null for anonymous view
  viewed_at     TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_streak_views_streak ON streak_views(streak_id);

8) animal_likes & 9) animal_views
CREATE TABLE animal_likes (
  like_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id     UUID REFERENCES animals(animal_id) ON DELETE CASCADE,
  user_id       UUID REFERENCES users(user_id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ DEFAULT now(),
  UNIQUE(animal_id, user_id)
);
CREATE INDEX idx_animal_likes_animal ON animal_likes(animal_id);

CREATE TABLE animal_views (
  view_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id     UUID REFERENCES animals(animal_id) ON DELETE CASCADE,
  user_id       UUID REFERENCES users(user_id) NULL,
  viewed_at     TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_animal_views_animal ON animal_views(animal_id);

10) animal_follows (ONLY animals can be followed — enforces your rule)
CREATE TABLE animal_follows (
  follow_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES users(user_id) ON DELETE CASCADE,
  animal_id     UUID REFERENCES animals(animal_id) ON DELETE CASCADE,
  created_at    TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, animal_id)
);
CREATE INDEX idx_animal_follows_user ON animal_follows(user_id);
CREATE INDEX idx_animal_follows_animal ON animal_follows(animal_id);

11) animal_health_checks (vet inspections)
CREATE TABLE animal_health_checks (
  check_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id        UUID REFERENCES animals(animal_id) ON DELETE CASCADE,
  vet_id           UUID REFERENCES users(user_id) ON DELETE SET NULL,
  check_date       DATE NOT NULL,
  health_status    VARCHAR(30) CHECK (health_status IN ('excellent','good','needs_care')),
  notes            TEXT,
  valid_until      DATE,       -- e.g., 30 days from check_date
  certificate_url  TEXT,
  created_at       TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_health_checks_animal ON animal_health_checks(animal_id);

12) animal_vaccinations
CREATE TABLE animal_vaccinations (
  vacc_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id        UUID REFERENCES animals(animal_id) ON DELETE CASCADE,
  vet_id           UUID REFERENCES users(user_id) ON DELETE SET NULL,
  vaccine_name     VARCHAR(150),
  vaccination_date DATE NOT NULL,
  valid_until      DATE,
  notes            TEXT,
  created_at       TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_vaccinations_animal ON animal_vaccinations(animal_id);

13) vet_availability (free slots / calendar)
CREATE TABLE vet_availability (
  slot_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vet_id        UUID REFERENCES users(user_id) ON DELETE CASCADE,
  slot_date     DATE NOT NULL,
  start_time    TIME NOT NULL,
  end_time      TIME NOT NULL,
  is_booked     BOOLEAN DEFAULT FALSE,
  booked_by     UUID REFERENCES users(user_id),
  created_at    TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_vet_avail_vet ON vet_availability(vet_id);
CREATE INDEX idx_vet_avail_date ON vet_availability(slot_date);

14) vet_appointments (when owner requests inspection)
CREATE TABLE vet_appointments (
  appointment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vet_id         UUID REFERENCES users(user_id) ON DELETE SET NULL,
  owner_id       UUID REFERENCES users(user_id) ON DELETE SET NULL,
  animal_id      UUID REFERENCES animals(animal_id) ON DELETE CASCADE,
  slot_id        UUID REFERENCES vet_availability(slot_id),
  status         VARCHAR(20) CHECK (status IN ('requested','confirmed','completed','cancelled')) DEFAULT 'requested',
  fee_amount     DECIMAL(12,2),
  platform_commission DECIMAL(12,2), -- 10% of vet fee
  created_at     TIMESTAMPTZ DEFAULT now(),
  updated_at     TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_vet_appt_vet ON vet_appointments(vet_id);
CREATE INDEX idx_vet_appt_owner ON vet_appointments(owner_id);


Vet multi-animal discount rule: compute fee_amount at booking creation: base_fee for first animal (e.g., 3000), subsequent animals 50% of base when same owner/family — implement logic in booking service.

15) featured_listings
CREATE TABLE featured_listings (
  featured_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id      UUID REFERENCES animals(animal_id) ON DELETE CASCADE,
  seller_id      UUID REFERENCES users(user_id) ON DELETE SET NULL,
  duration_days  INT NOT NULL,
  start_date     DATE,
  end_date       DATE,
  amount_paid    DECIMAL(12,2),
  payment_status VARCHAR(20) CHECK (payment_status IN ('paid','pending','failed')) DEFAULT 'pending',
  created_at     TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_featured_animal ON featured_listings(animal_id);

16) sales (completed sale record, system created & immutable — same as AnimalSaleHistory earlier)
CREATE TABLE sales (
  sale_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id       UUID REFERENCES animals(animal_id) ON DELETE SET NULL,
  seller_id       UUID REFERENCES users(user_id),
  buyer_id        UUID REFERENCES users(user_id),
  sale_price      DECIMAL(12,2),
  platform_fee    DECIMAL(12,2), -- 2% fee
  seller_amount   DECIMAL(12,2), -- sale_price - platform_fee
  sale_date       TIMESTAMPTZ DEFAULT now(),
  created_by_system BOOLEAN DEFAULT TRUE, -- ensures only system creates this
  created_at      TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_sales_animal ON sales(animal_id);
CREATE INDEX idx_sales_seller ON sales(seller_id);


Immutability note: application/service should prevent UPDATE/DELETE on sales rows after creation (or use DB-level policy/trigger to restrict).

17) seller_levels
CREATE TABLE seller_levels (
  level_id     SERIAL PRIMARY KEY,
  name         VARCHAR(60),
  min_sales    INT DEFAULT 0,
  min_rating   DECIMAL(3,2) DEFAULT 0.0,
  benefits     JSONB
);

18) seller_stats (aggregate / updated by job)
CREATE TABLE seller_stats (
  seller_id      UUID PRIMARY KEY REFERENCES users(user_id),
  total_sales    INT DEFAULT 0,
  total_earnings DECIMAL(14,2) DEFAULT 0.00,
  avg_rating     DECIMAL(3,2) DEFAULT 0.0,
  current_level  INT REFERENCES seller_levels(level_id),
  last_updated   TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_seller_stats_level ON seller_stats(current_level);

19) reviews (buyers review sellers & vets)
CREATE TABLE reviews (
  review_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reviewer_id    UUID REFERENCES users(user_id),
  reviewee_id    UUID REFERENCES users(user_id), -- seller or vet
  reviewee_type  VARCHAR(10) CHECK (reviewee_type IN ('seller','vet')),
  rating         INT CHECK (rating >= 1 AND rating <= 5),
  comment        TEXT,
  sale_id        UUID REFERENCES sales(sale_id), -- optional
  created_at     TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_reviews_reviewee ON reviews(reviewee_id);

20) seller_earnings (payments / payouts record)
CREATE TABLE seller_earnings (
  earning_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id      UUID REFERENCES users(user_id),
  source_type    VARCHAR(20) CHECK (source_type IN ('sale','featured','refund','adjustment','vet_commission')),
  source_id      UUID, -- e.g., sale_id or featured_id
  gross_amount   DECIMAL(12,2), -- amount before commission
  platform_fee   DECIMAL(12,2),
  net_amount     DECIMAL(12,2),
  paid_out       BOOLEAN DEFAULT FALSE,
  paid_out_at    TIMESTAMPTZ,
  created_at     TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_seller_earnings_seller ON seller_earnings(seller_id);

21) payments (gateway transactions)
CREATE TABLE payments (
  payment_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID REFERENCES users(user_id),
  amount         DECIMAL(14,2),
  currency       VARCHAR(10) DEFAULT 'PKR',
  provider       VARCHAR(50),
  provider_txn   VARCHAR(200),
  purpose        VARCHAR(50), -- 'featured','vet_fee','sale','wallet_topup'
  status         VARCHAR(20) CHECK (status IN ('pending','success','failed')),
  created_at     TIMESTAMPTZ DEFAULT now()
);

22) platform_commissions (commission records)
CREATE TABLE platform_commissions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_type  VARCHAR(20), -- 'sale','vet_fee'
  reference_id    UUID,
  amount          DECIMAL(12,2),
  collected_at    TIMESTAMPTZ DEFAULT now()
);

23) notifications
CREATE TABLE notifications (
  notif_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID REFERENCES users(user_id), -- recipient
  animal_id      UUID REFERENCES animals(animal_id) NULL,
  type           VARCHAR(40),
  title          TEXT,
  body           TEXT,
  is_read        BOOLEAN DEFAULT FALSE,
  created_at     TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_notifications_user ON notifications(user_id);

24) advertisements
CREATE TABLE advertisements (
  ad_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name   VARCHAR(150),
  ad_title       VARCHAR(250),
  ad_image       TEXT,
  ad_url         TEXT,
  placement      VARCHAR(20) CHECK (placement IN ('banner','sidebar','native')),
  start_date     DATE,
  end_date       DATE,
  amount_paid    DECIMAL(12,2),
  status         VARCHAR(20) CHECK (status IN ('active','paused','expired')),
  created_at     TIMESTAMPTZ DEFAULT now()
);

25) animal_stats (optional materialized view or table for very fast queries)

Use a materialized view or a table updated by a worker that contains computed fields for listing pages:

CREATE TABLE animal_stats (
  animal_id       UUID PRIMARY KEY REFERENCES animals(animal_id),
  like_count      INT DEFAULT 0,
  view_count      INT DEFAULT 0,
  follower_count  INT DEFAULT 0,
  current_streak  INT DEFAULT 0,
  last_streak_date DATE
);


Keep this in sync with triggers or a nightly job for high performance listing queries.

How streak logic / counters should work (implementation notes)

Owner posts a streak update: insert into streaks with streak_date = today.

If animals.last_streak_date = yesterday then animals.current_streak_count += 1; else set current_streak_count = 1.

Update animals.last_streak_date = streak_date.

Add notification to followers (insert into notifications for each follower).

Optionally broadcast real-time event via websockets.

Computing current streak from scratch (example conceptual query):

-- Conceptual approach: count consecutive days back from last_streak_date
WITH s AS (
  SELECT streak_date
  FROM streaks
  WHERE animal_id = :animal_id
  ORDER BY streak_date DESC
)
-- then iterate to count consecutive dates. In practice do this in app code or maintain current_streak_count on write.


Recommendation: maintain current_streak_count and last_streak_date at write time (simpler & fast).

Streak engagement: users can streak_likes or streak_views. The streaks.like_count/view_count should be updated by a trigger or background job reading the per-user tables.

Index & performance suggestions

Add indexes on animals(status, is_featured, price) for marketplace filtering.

Index streaks(animal_id, streak_date) for streak history.

Keep aggregated counters (like_count, view_count, follower_count) in animals or animal_stats to avoid counting large tables for every listing view. Update these counters in near-real-time using asynchronous workers / message queue.

Use materialized views for “Top Pets This Week” / “Top Sellers” and refresh periodically.

Access / role checks for UI display

Owner Dashboard is shown when user_roles contains role = 'owner'.

Seller Dashboard shown when role = 'seller'. When owner toggles “list for sale” for an animal, the backend should insert role 'seller' if not present and enable seller dashboard.

Vet Dashboard shown when role = 'vet' is active.

All follow/like APIs must verify they operate only on animal_id (no owner follow endpoint).

If you want, I can now:

produce ER diagram (visual) for these tables, or

provide example SQL migration files for the main tables, or

sketch UI wireframes for the Owner, Seller, Vet dashboards showing where streaks / likes / views are displayed.

Which one would you like next?
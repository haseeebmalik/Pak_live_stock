import { ArrowRight } from "lucide-react"
import { useTranslation } from "react-i18next"

export function CallToAction({ signupUrl }: { signupUrl: string }) {
  const { t } = useTranslation("partnership")

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-orange-400 bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 p-8 text-white shadow-2xl">
      <div className="absolute -right-12 -top-12 size-40 rounded-full bg-white/20 blur-3xl" />
      <div className="absolute -bottom-12 -left-12 size-40 rounded-full bg-white/20 blur-3xl" />
      <div className="relative z-10 flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
        <div className="text-center sm:text-left">
          <h2 className="mb-2 text-2xl font-bold sm:text-3xl">
            {t("cta.title")}
          </h2>
          <p className="text-lg text-white/90">{t("cta.subtitle")}</p>
        </div>
        <a
          className="group inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 font-bold text-slate-900 shadow-lg transition-all hover:scale-105 hover:bg-slate-50 hover:shadow-xl"
          href={signupUrl}
        >
          <span>{t("buttons.signUpNow")}</span>
          <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
        </a>
      </div>
    </div>
  )
}

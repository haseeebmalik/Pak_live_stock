import { transportRepository } from "../repository/transport.repository"

class TransportService {
  public async verifyCode({
    code,
    deviceFingerprint,
  }: {
    code: string
    deviceFingerprint: string
  }) {
    return transportRepository.verifyTransportCode(code, deviceFingerprint)
  }

  public async markBuyerDriverArrivedAtFarm({
    code,
    deviceFingerprint,
  }: {
    code: string
    deviceFingerprint: string
  }) {
    return transportRepository.markBuyerDriverArrivedAtFarm(
      code,
      deviceFingerprint
    )
  }

  public async markSellerDriverArrivedAtBuyer({
    code,
    deviceFingerprint,
  }: {
    code: string
    deviceFingerprint: string
  }) {
    return transportRepository.markSellerDriverArrivedAtBuyer(
      code,
      deviceFingerprint
    )
  }

  public async markOrderDeliveredBySellerDriver({
    code,
    deviceFingerprint,
  }: {
    code: string
    deviceFingerprint: string
  }) {
    return transportRepository.markOrderDeliveredBySellerDriver(
      code,
      deviceFingerprint
    )
  }
}

export const transportService = new TransportService()

export function calculatePayableFee(consultationFee, visitType) {
  const fee = Number(consultationFee) || 0
  if (visitType === 'video') {
    return Math.round(fee * 0.8)
  }
  return fee
}

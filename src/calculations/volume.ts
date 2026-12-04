export interface AdminVolumeCalc {
  doseMg: number
  concentrationMgPerMl: number
  volumeMl: number
  formula: string
  substitution: string
  steps: string[]
  verified: boolean
  educationalOnly: boolean
}

export function calculateAdminVolume(
  doseMg: number,
  concentrationMgPerMl: number,
  formulationVerified: boolean,
): AdminVolumeCalc {
  const volumeMl =
    concentrationMgPerMl > 0 ? doseMg / concentrationMgPerMl : 0

  return {
    doseMg,
    concentrationMgPerMl,
    volumeMl,
    formula: 'Volume (mL) = Required dose (mg) ÷ Verified concentration (mg/mL)',
    substitution: `${doseMg.toFixed(4)} ÷ ${concentrationMgPerMl}`,
    steps: [
      `Divide dose by concentration: ${doseMg.toFixed(4)} ÷ ${concentrationMgPerMl} = ${volumeMl.toFixed(4)} mL`,
    ],
    verified: formulationVerified,
    educationalOnly: !formulationVerified,
  }
}
export function getSuperwallPlacementForAge(ageInput: number | string | null | undefined): string {
  const age = typeof ageInput === 'string' ? parseInt(ageInput, 10) : (ageInput ?? NaN);

  if (Number.isNaN(age) || age <= 0) {
    return '29-40';
  }

  if (age < 14) return 'Under18';
  if (age >= 14 && age <= 17) return '18-22';
  if (age >= 18 && age <= 22) return '18-22';
  if (age >= 23 && age <= 28) return '23-28';
  if (age >= 29 && age <= 39) return '29-40';
  if (age >= 40 && age <= 55) return '40-55';

  return '55+';
}

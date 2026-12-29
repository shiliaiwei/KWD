const khmerDigits = "០១២៣៤៥៦៧៨៩";

export function khmerNumber(value: number) {
  return value.toLocaleString("en-US").replace(/[0-9]/g, (digit) => khmerDigits[Number(digit)]);
}

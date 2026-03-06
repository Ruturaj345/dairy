/**
 * Replace {{key}} placeholders in template string
 * @param template HTML template string
 * @param data Object containing replacement values
 * @returns string
 */
export function replaceTemplate(
  template: string,
  data: Record<string, string>
): string {
  return template.replace(/{{(.*?)}}/g, (_, key) => {
    const trimmedKey = key.trim();
    return data[trimmedKey] ?? "";
  });
}
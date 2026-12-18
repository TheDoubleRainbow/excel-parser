import { expect, test } from '@playwright/test';
import * as xlsx from 'xlsx';

test('reads transition tables in all supported spreadsheet formats', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  const uploads = page.locator('.file-inputs input[type=file]');
  await expect(uploads).toHaveCount(2);

  for (const [extension, bookType] of [['xls', 'biff8'], ['xlsx', 'xlsx'], ['xlsm', 'xlsm']] as const) {
    const workbook = xlsx.utils.book_new();
    const sheetName = 'Fixture ' + extension;
    xlsx.utils.book_append_sheet(workbook, xlsx.utils.aoa_to_sheet([['Name', 'Value'], ['fixture', 42]]), sheetName);
    await uploads.first().setInputFiles({
      name: 'Audio.' + extension,
      mimeType: 'application/octet-stream',
      buffer: xlsx.write(workbook, { type: 'buffer', bookType }),
    });
    await expect(page.locator('.sheet-selector select')).toContainText(sheetName);
  }
  expect(errors).toEqual([]);
});

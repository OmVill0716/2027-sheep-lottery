import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * 実アプリをViteの通常の入口から操作する。
 * Math.random を固定の値の列に置き換え、抽選結果と演出の選択を再現できるようにする。
 * 演出の秒数は page.clock で進める（シルエット1.8秒、レア1.8秒、切り替え1.2秒）。
 */

const SHAKING_MS = 1800;
const RARE_MS = 1800;
const REVEAL_MS = 1200;
const OPENING_HINT = '画像を押すと、この回の結果を表示';

/** 10連の固定の乱数（抽選順）と、その結果の名前。重複を含む */
const TEN_VALUES = [0.1, 0.45, 0.1, 0.7, 0.995, 0.85, 0.1, 0.92, 0.45, 0.97];
const TEN_NAMES = ['ヤギ', 'アルパカ', 'ヤギ', 'ウシ', '執事', 'ラクダ', 'ヤギ', '羊毛セーター', 'アルパカ', 'ジンギスカン'];
/** レア演出の位置を決める乱数。index = floor(v * 10)、位置 = index + 1 */
const rareValue = (position: number) => (position - 1 + 0.5) / 10;

const ODDS = [
  ['ヤギ', '40%'],
  ['アルパカ', '25%'],
  ['ウシ', '15%'],
  ['ラクダ', '10%'],
  ['羊毛セーター', '5%'],
  ['ジンギスカン', '4%'],
  ['執事', '1%'],
  ['羊', '脱柵'],
] as const;

/**
 * 抽選処理（src/game/draw.ts）からの Math.random 呼び出しにだけ、指定の値を順に返す。
 * 開発サーバーやReactなど他の呼び出しには本来の Math.random を使い、値の列がずれないようにする。
 * 値が尽きたら本来の Math.random に戻す。
 */
async function seedRandom(page: Page, values: number[]) {
  await page.addInitScript((seq: number[]) => {
    const original = Math.random.bind(Math);
    let i = 0;
    Math.random = () => {
      const fromDraw = (new Error().stack ?? '').includes('/src/game/draw.ts');
      return fromDraw && i < seq.length ? seq[i++] : original();
    };
  }, values);
}

/** 時計を止めてアプリを開く。演出は runFor で進める */
async function openApp(page: Page, values: number[]) {
  await seedRandom(page, values);
  await page.clock.install({ time: new Date('2027-01-01T09:00:00+09:00') });
  await page.goto('/');
  await page.clock.pauseAt(new Date('2027-01-01T09:00:01+09:00'));
  await expect(page.getByRole('heading', { name: '2027年 新春羊くじ' })).toBeVisible();
}

const skipSwitch = (page: Page) => page.getByRole('switch', { name: /演出スキップ/ });
const playingStatus = (page: Page) => page.getByRole('status').filter({ hasText: '演出中' });
const openingImage = (page: Page) => page.getByRole('button', { name: OPENING_HINT });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const progress = (page: Page) => page.locator('.progress-label');
const resultImage = (page: Page) => page.locator('.screen--result .prize-stage__visual img');

/** スマホではタップ、PCではクリックで操作する */
async function press(locator: Locator, hasTouch: boolean | undefined) {
  if (hasTouch) await locator.tap();
  else await locator.click();
}

async function expectSkip(page: Page, on: boolean) {
  await expect(skipSwitch(page)).toHaveAttribute('aria-checked', String(on));
  await expect(skipSwitch(page)).toContainText(on ? 'ON' : 'OFF');
}

/** 個別結果の表示を確認する */
async function expectResult(page: Page, name: string, position?: number) {
  await expect(page.locator('.screen--result')).toBeVisible();
  await expect(resultImage(page)).toHaveAttribute('alt', name);
  await expect(page.locator('.prize-stage__name')).toHaveText(name);
  await expect(playingStatus(page)).toHaveCount(0);
  await expect(skipSwitch(page)).toBeVisible();
  if (position === undefined) await expect(progress(page)).toHaveCount(0);
  else await expect(progress(page)).toHaveText(`${position} / 10`);
}

/** 演出中の表示を確認する */
async function expectOpening(page: Page, position?: number) {
  await expect(page.locator('.screen--opening')).toBeVisible();
  await expect(playingStatus(page)).toBeVisible();
  await expect(skipSwitch(page)).toHaveCount(0);
  await expect(page.getByRole('img', { name: '羊のシルエット' })).toBeVisible();
  if (position === undefined) await expect(progress(page)).toHaveCount(0);
  else await expect(progress(page)).toHaveText(`${position} / 10`);
}

async function expectAllResults(page: Page, names: readonly string[]) {
  await expect(page.getByRole('heading', { name: '10連の結果' })).toBeVisible();
  const cards = page.getByRole('list', { name: '抽選順の結果' }).locator('.prize-card__name');
  await expect(cards).toHaveText([...names]);
  await expect(skipSwitch(page)).toHaveCount(0);
  await expect(playingStatus(page)).toHaveCount(0);
}

/** 提供割合の表示と縦並びを確認し、「最初に戻る」でタイトルへ戻る */
async function expectOddsAndGoBack(page: Page) {
  await expect(page.getByRole('heading', { name: '提供割合' })).toBeVisible();
  await expect(skipSwitch(page)).toHaveCount(0);
  const items = page.locator('.odds-item');
  await expect(items).toHaveCount(ODDS.length);
  await expect(page.locator('.odds-item__name')).toHaveText(ODDS.map(([n]) => n));
  await expect(page.locator('.odds-item__rate')).toHaveText(ODDS.map(([, r]) => r));
  await expect(items.last().locator('img')).toHaveAttribute('alt', '壊れた柵と足跡');
  await expect(page.locator('.odds-total')).toHaveText('合計 100%');
  await expect(page.locator('.odds-greeting')).toHaveText('本年もよろしくお願いいたします。');

  // 各項目は名前・画像・割合の順に縦に並び、項目も1列に積む
  let previousBottom = -Infinity;
  for (let i = 0; i < ODDS.length; i++) {
    const item = items.nth(i);
    await item.locator('img').evaluate((img: HTMLImageElement) => img.decode().catch(() => undefined));
    const name = (await item.locator('.odds-item__name').boundingBox())!;
    const img = (await item.locator('img').boundingBox())!;
    const rate = (await item.locator('.odds-item__rate').boundingBox())!;
    const box = (await item.boundingBox())!;
    expect(name.y + name.height).toBeLessThanOrEqual(img.y + 1);
    expect(img.y + img.height).toBeLessThanOrEqual(rate.y + 1);
    expect(box.y).toBeGreaterThanOrEqual(previousBottom - 1);
    previousBottom = box.y + box.height;
  }
  // ページ全体を縦にスクロールして読む
  const scrollable = await page.evaluate(
    () => document.documentElement.scrollHeight > window.innerHeight,
  );
  expect(scrollable).toBe(true);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);

  await button(page, '最初に戻る').click();
  await expect(page.getByRole('heading', { name: '2027年 新春羊くじ' })).toBeVisible();
}

test.describe('タイトル', () => {
  test('タイトル、キャッチコピー、おみくじ箱、2つのボタン、演出スキップOFFを表示する', async ({ page }) => {
    await openApp(page, []);
    await expect(page.getByText('今年こそ、羊に会える気がする。')).toBeVisible();
    await expect(page.getByRole('img', { name: 'おみくじ箱', exact: true })).toBeVisible();
    await expect(button(page, '1連を引く')).toBeVisible();
    await expect(button(page, '10連を引く')).toBeVisible();
    await expectSkip(page, false);
  });
});

test.describe('1連', () => {
  for (const [value, effect] of [
    [0.1, 'glow'],
    [0.5, 'sparkle'],
    [0.9, 'sweep'],
  ] as const) {
    test(`演出スキップOFF：演出完了で結果を表示する（効果 ${effect}）`, async ({ page }) => {
      // 1つ目で結果（0.45 → アルパカ）、2つ目で効果を選ぶ
      await openApp(page, [0.45, value]);
      await button(page, '1連を引く').click();
      await expectOpening(page);
      await expect(page.locator('.prize-stage__name')).toHaveClass(/is-empty/);

      await page.clock.runFor(SHAKING_MS);
      await expect(openingImage(page)).toHaveAttribute('data-phase', 'revealing');
      await expect(page.locator(`.reveal--${effect}`)).toBeVisible();
      await expect(page.locator('.prize-stage__name')).toHaveText('アルパカ');
      await expect(playingStatus(page)).toBeVisible();

      await page.clock.runFor(REVEAL_MS);
      await expectResult(page, 'アルパカ');
      await expectSkip(page, false);
      await expect(button(page, '提供割合を見る')).toBeVisible();
      await expect(button(page, '次へ')).toHaveCount(0);
      await expect(button(page, '一斉開封する')).toHaveCount(0);
      await expect(button(page, '結果一覧へ')).toHaveCount(0);

      await button(page, '提供割合を見る').click();
      await expectOddsAndGoBack(page);
      await expectSkip(page, false);
    });
  }

  test('演出スキップON：演出を省いてすぐ結果を表示する', async ({ page }) => {
    await openApp(page, [0.995, 0.1]);
    await skipSwitch(page).click();
    await expectSkip(page, true);
    await button(page, '1連を引く').click();
    await expectResult(page, '執事');
    await expectSkip(page, true);
  });

  test('演出中の画像を押すと、その場で結果を表示し、設定は変わらない。遅い完了は影響しない', async ({ page }, testInfo) => {
    await openApp(page, [0.7, 0.1]);
    await button(page, '1連を引く').click();
    await expectOpening(page);
    await page.clock.runFor(SHAKING_MS / 2);
    await press(openingImage(page), testInfo.project.use.hasTouch);
    await expectResult(page, 'ウシ');
    await expectSkip(page, false);

    // 本来の演出完了の時刻を過ぎても、結果画面のまま
    await page.clock.runFor(SHAKING_MS + RARE_MS + REVEAL_MS);
    await expectResult(page, 'ウシ');

    // 結果画面で設定を再び操作できる
    await skipSwitch(page).click();
    await expectSkip(page, true);
  });

  test('切り替え中の画像を押しても、結果画面へ1回だけ進む', async ({ page }, testInfo) => {
    await openApp(page, [0.1, 0.1]);
    await button(page, '1連を引く').click();
    await page.clock.runFor(SHAKING_MS);
    await expect(openingImage(page)).toHaveAttribute('data-phase', 'revealing');
    await page.clock.runFor(REVEAL_MS - 10);
    await press(openingImage(page), testInfo.project.use.hasTouch);
    await page.clock.runFor(100);
    await expectResult(page, 'ヤギ');
  });
});

test.describe('10連', () => {
  test('最後まで個別に確認する：OFFの演出、タップ、レア演出、途中でON、9件目と10件目のボタン', async ({ page }, testInfo) => {
    const hasTouch = testInfo.project.use.hasTouch;
    await openApp(page, [...TEN_VALUES, rareValue(3)]);
    await button(page, '10連を引く').click();

    // 10箱の画面
    await expect(page.getByRole('heading', { name: '10連' })).toBeVisible();
    const boxes = page.getByRole('list', { name: '未開封のおみくじ箱' }).getByRole('img');
    await expect(boxes).toHaveCount(10);
    for (let i = 0; i < 10; i++) await expect(boxes.nth(i)).toHaveAttribute('alt', `おみくじ箱 ${i + 1}`);
    await expectSkip(page, false);
    await expect(button(page, '開封する')).toBeVisible();
    await expect(button(page, '一斉開封する')).toBeVisible();

    // 1件目：演出完了で結果へ。レア演出なし
    await button(page, '開封する').click();
    await expectOpening(page, 1);
    await page.clock.runFor(SHAKING_MS);
    await expect(openingImage(page)).toHaveAttribute('data-phase', 'revealing');
    await page.clock.runFor(REVEAL_MS);
    await expectResult(page, TEN_NAMES[0], 1);

    // 2件目：演出中のタップで結果へ。遅い完了は次の結果に影響しない
    await button(page, '次へ').click();
    await expectOpening(page, 2);
    await press(openingImage(page), hasTouch);
    await expectResult(page, TEN_NAMES[1], 2);
    await page.clock.runFor(SHAKING_MS + RARE_MS + REVEAL_MS);
    await expectResult(page, TEN_NAMES[1], 2);

    // 3件目：レア演出の対象。レア演出の途中で押すとその場で終了する
    await button(page, '次へ').click();
    await expectOpening(page, 3);
    await page.clock.runFor(SHAKING_MS);
    await expect(openingImage(page)).toHaveAttribute('data-phase', 'rare');
    await expect(page.locator('.fx-rare')).toHaveCount(1);
    await expect(playingStatus(page)).toBeVisible();
    await page.clock.runFor(RARE_MS / 2);
    await press(openingImage(page), hasTouch);
    await expectResult(page, TEN_NAMES[2], 3);

    // 4件目：新しい演出は前の通知で終わらず、通常の長さで進む
    await button(page, '次へ').click();
    await expectOpening(page, 4);
    await page.clock.runFor(SHAKING_MS - 100);
    await expectOpening(page, 4);
    await page.clock.runFor(100);
    await expect(openingImage(page)).toHaveAttribute('data-phase', 'revealing');
    await page.clock.runFor(REVEAL_MS);
    await expectResult(page, TEN_NAMES[3], 4);

    // 結果画面で設定をONにすると、次の1件から演出を省く
    await skipSwitch(page).click();
    await expectSkip(page, true);
    for (let position = 5; position <= 9; position++) {
      await button(page, '次へ').click();
      await expectResult(page, TEN_NAMES[position - 1], position);
      await expect(button(page, '次へ')).toBeVisible();
      await expect(button(page, '一斉開封する')).toBeVisible();
      await expect(button(page, '結果一覧へ')).toHaveCount(0);
    }

    // 10件目は「結果一覧へ」だけ
    await button(page, '次へ').click();
    await expectResult(page, TEN_NAMES[9], 10);
    await expect(button(page, '結果一覧へ')).toBeVisible();
    await expect(button(page, '次へ')).toHaveCount(0);
    await expect(button(page, '一斉開封する')).toHaveCount(0);
    await expect(button(page, '提供割合を見る')).toHaveCount(0);

    await button(page, '結果一覧へ').click();
    await expectAllResults(page, TEN_NAMES);

    await button(page, '提供割合を見る').click();
    await expectOddsAndGoBack(page);
    // 設定はページ内で引き継ぐ
    await expectSkip(page, true);
  });

  test('レア演出へ入る前に画像を押すと、レア演出も省く', async ({ page }, testInfo) => {
    await openApp(page, [...TEN_VALUES, rareValue(1)]);
    await button(page, '10連を引く').click();
    await button(page, '開封する').click();
    await expectOpening(page, 1);
    await expect(openingImage(page)).toHaveAttribute('data-phase', 'shaking');
    await press(openingImage(page), testInfo.project.use.hasTouch);
    await expectResult(page, TEN_NAMES[0], 1);
    await page.clock.runFor(SHAKING_MS + RARE_MS + REVEAL_MS);
    await expect(page.locator('.fx-rare')).toHaveCount(0);
    await expectResult(page, TEN_NAMES[0], 1);
  });

  test('レア演出は選ばれた1件だけで、演出完了でも結果へ進む', async ({ page }) => {
    await openApp(page, [...TEN_VALUES, rareValue(2)]);
    await button(page, '10連を引く').click();
    await button(page, '開封する').click();
    await page.clock.runFor(SHAKING_MS);
    await expect(openingImage(page)).toHaveAttribute('data-phase', 'revealing');
    await page.clock.runFor(REVEAL_MS);
    await expectResult(page, TEN_NAMES[0], 1);

    await button(page, '次へ').click();
    await page.clock.runFor(SHAKING_MS);
    await expect(openingImage(page)).toHaveAttribute('data-phase', 'rare');
    await page.clock.runFor(RARE_MS);
    await expect(openingImage(page)).toHaveAttribute('data-phase', 'revealing');
    await page.clock.runFor(REVEAL_MS);
    await expectResult(page, TEN_NAMES[1], 2);

    await button(page, '次へ').click();
    await page.clock.runFor(SHAKING_MS);
    await expect(openingImage(page)).toHaveAttribute('data-phase', 'revealing');
  });

  test('演出スキップONでは、レア演出の対象でも演出を省く', async ({ page }) => {
    await openApp(page, [...TEN_VALUES, rareValue(1)]);
    await skipSwitch(page).click();
    await button(page, '10連を引く').click();
    await expectSkip(page, true);
    await button(page, '開封する').click();
    await expectResult(page, TEN_NAMES[0], 1);
    await expect(page.locator('.screen--opening')).toHaveCount(0);
  });

  test('10箱の画面から一斉開封すると、全10件を抽選順に一覧表示する', async ({ page }) => {
    await openApp(page, [...TEN_VALUES, rareValue(5)]);
    await button(page, '10連を引く').click();
    await button(page, '一斉開封する').click();
    await expectAllResults(page, TEN_NAMES);
    await button(page, '提供割合を見る').click();
    await expectOddsAndGoBack(page);
  });

  test('途中（3件目）から一斉開封すると、確認済みを含む全10件を同じ順で表示する', async ({ page }) => {
    await openApp(page, [...TEN_VALUES, rareValue(10)]);
    await skipSwitch(page).click();
    await button(page, '10連を引く').click();
    await button(page, '開封する').click();
    await button(page, '次へ').click();
    await button(page, '次へ').click();
    await expectResult(page, TEN_NAMES[2], 3);
    await button(page, '一斉開封する').click();
    await expectAllResults(page, TEN_NAMES);
  });

  test('9件目から一斉開封すると、10件目の個別表示を省いて全10件を表示する', async ({ page }) => {
    await openApp(page, [...TEN_VALUES, rareValue(10)]);
    await skipSwitch(page).click();
    await button(page, '10連を引く').click();
    await button(page, '開封する').click();
    for (let position = 2; position <= 9; position++) await button(page, '次へ').click();
    await expectResult(page, TEN_NAMES[8], 9);
    await button(page, '一斉開封する').click();
    await expectAllResults(page, TEN_NAMES);
  });
});

test.describe('実時間・実乱数', () => {
  test('乱数も時計も固定せず、1連の演出が自然に終わって7種類のいずれかを表示する', async ({ page }) => {
    await page.goto('/');
    await button(page, '1連を引く').click();
    await expectOpening(page);
    await expect(page.locator('.screen--result')).toBeVisible({ timeout: SHAKING_MS + REVEAL_MS + 3000 });
    const name = await resultImage(page).getAttribute('alt');
    expect(ODDS.slice(0, 7).map(([n]) => n)).toContain(name);
    await expect(page.locator('.prize-stage__name')).toHaveText(name!);
  });
});

test.describe('プレイ終了と設定', () => {
  test('「最初に戻る」で結果を破棄して新しいプレイを始められ、再読み込みで初期状態に戻る', async ({ page }) => {
    // 1回目の10連の後、2回目は1連（0.995 → 執事）
    await openApp(page, [...TEN_VALUES, rareValue(1), 0.995, 0.1]);
    await skipSwitch(page).click();
    await button(page, '10連を引く').click();
    await button(page, '一斉開封する').click();
    await button(page, '提供割合を見る').click();
    await expectOddsAndGoBack(page);
    await expectSkip(page, true);

    await button(page, '1連を引く').click();
    await expectResult(page, '執事');

    // 再読み込みで、設定もタイトルも初期状態に戻る
    await page.reload();
    await expect(page.getByRole('heading', { name: '2027年 新春羊くじ' })).toBeVisible();
    await expectSkip(page, false);
  });
});

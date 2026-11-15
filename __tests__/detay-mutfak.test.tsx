import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import { useUserStore } from "@/store/userStore";
import { setDeviceLanguage } from "@/test-utils/i18nMocks";

// Depo render'dan önce act olmadan doldurulur: render öncesi act() ilk çizimi bozuyor.
beforeEach(() => setDeviceLanguage("tr"));

function own(...ids: string[]) {
  for (const id of ids) useUserStore.getState().toggleInventory(id);
}

const selected = (name: string) =>
  screen.getByRole("button", { name }).props.accessibilityState?.selected;

test("varsayılan yöntem envantere en uygun olan", async () => {
  own("moka-pot", "filtre-kahve", "sut", "sut-kopurtucu");
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(selected("Moka pot ile")).toBe(true);
  expect(selected("Espresso makinesiyle")).toBe(false);
});

test("boş envanterde ilk yöntem", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(selected("Espresso makinesiyle")).toBe(true);
});

test("satır göstergeleri", async () => {
  own("sut");
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  expect(screen.getByLabelText("Süt, 200 ml, mutfağında var")).toBeTruthy();
  expect(screen.getByLabelText("Espresso makinesi, eksik")).toBeTruthy();
  expect(screen.getByLabelText("Fincan, mutfağında var")).toBeTruthy();
  expect(screen.getByLabelText("Şeker, isteğe göre, isteğe bağlı, eksik")).toBeTruthy();
});

test("isteğe bağlı ekipman etiketi", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/espresso" });
  expect(screen.getByLabelText("Terazi, isteğe bağlı, eksik")).toBeTruthy();
});

// Kullanıcı kararı (2026-11-15): Detay'dan Mutfağım'a geçiş düğmesi kaldırıldı; eksikler listedeyse düğme yok.
test("alışveriş butonu: eksik varsa ekle, hepsi listedeyse düğme yok", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });

  await fireEvent.press(screen.getByRole("button", { name: "Eksikleri listeye ekle" }));
  expect(useUserStore.getState().shoppingList.items.map((i) => i.itemId)).toEqual([
    "espresso-makinesi",
    "sut-kopurtucu",
    "kahve-cekirdegi",
    "sut",
  ]);
  expect(screen.queryByRole("button", { name: "Eksikleri listeye ekle" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Alışveriş listesini aç" })).toBeNull();
});

test("eksik yoksa alışveriş butonu yok", async () => {
  own("french-press", "su-isiticisi", "kahve-degirmeni", "kahve-cekirdegi");
  await renderRouter("./app", { initialUrl: "/kahve/french-press" });
  expect(screen.queryByRole("button", { name: "Eksikleri listeye ekle" })).toBeNull();
});

test("yöntem değişince göstergeler ve buton güncellenir", async () => {
  await renderRouter("./app", { initialUrl: "/kahve/latte" });
  await fireEvent.press(screen.getByRole("button", { name: "Eksikleri listeye ekle" }));
  expect(screen.queryByRole("button", { name: "Eksikleri listeye ekle" })).toBeNull();

  await fireEvent.press(screen.getByRole("button", { name: "Moka pot ile" }));

  expect(screen.getByRole("button", { name: "Eksikleri listeye ekle" })).toBeTruthy();
  expect(screen.getByLabelText("Moka pot, eksik")).toBeTruthy();
});

describe("tek tek listeye ekleme", () => {
  const listedIds = () => useUserStore.getState().shoppingList.items.map((i) => i.itemId);

  test("eksik öğe tek başına eklenir ve çıkarılır", async () => {
    await renderRouter("./app", { initialUrl: "/kahve/latte" });

    await fireEvent.press(screen.getByRole("button", { name: "Süt, listeye ekle" }));
    expect(listedIds()).toEqual(["sut"]);
    expect(screen.getByLabelText("Süt, 200 ml, eksik, listede")).toBeTruthy();

    await fireEvent.press(screen.getByRole("button", { name: "Süt, listeden çıkar" }));
    expect(listedIds()).toEqual([]);
    expect(screen.getByLabelText("Süt, 200 ml, eksik")).toBeTruthy();
  });

  test("mutfakta olan öğede düğme yok", async () => {
    own("sut");
    await renderRouter("./app", { initialUrl: "/kahve/latte" });
    expect(screen.queryByRole("button", { name: "Süt, listeye ekle" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Fincan, listeye ekle" })).toBeNull();
  });

  test("isteğe bağlı öğe eklenebilir", async () => {
    await renderRouter("./app", { initialUrl: "/kahve/latte" });
    await fireEvent.press(screen.getByRole("button", { name: "Şeker, listeye ekle" }));
    expect(listedIds()).toEqual(["seker"]);
    expect(screen.getByLabelText("Şeker, isteğe göre, isteğe bağlı, eksik, listede")).toBeTruthy();
  });

  test("ekipman da tek başına eklenir", async () => {
    await renderRouter("./app", { initialUrl: "/kahve/latte" });
    await fireEvent.press(screen.getByRole("button", { name: "Espresso makinesi, listeye ekle" }));
    expect(screen.getByLabelText("Espresso makinesi, eksik, listede")).toBeTruthy();
  });

  // D1: çekirdeği olup değirmeni olmayan kullanıcıda öğütülmüş kahvenin asıl eksiği değirmen.
  test("çekirdek var, değirmen yok: öğütülmüş kahve satırı değirmeni listeler", async () => {
    own("moka-pot", "kahve-cekirdegi", "sut", "sut-kopurtucu");
    await renderRouter("./app", { initialUrl: "/kahve/latte" });
    await fireEvent.press(screen.getByRole("button", { name: "Moka pot ile" }));

    expect(screen.getByText("Eksik: Kahve değirmeni")).toBeTruthy();
    expect(screen.getByLabelText("Öğütülmüş kahve, 15 g, eksik, Eksik: Kahve değirmeni")).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: "Kahve değirmeni, listeye ekle" }));
    expect(listedIds()).toEqual(["kahve-degirmeni"]);
    expect(screen.getByRole("button", { name: "Kahve değirmeni, listeden çıkar" })).toBeTruthy();
    // Tek eksik listede: toplu düğme yok.
    expect(screen.queryByRole("button", { name: "Eksikleri listeye ekle" })).toBeNull();
  });

  // Listede öğütülmüş kahve zaten varsa eksik karşılanmış sayılır; düğme onu çıkarır.
  test("çekirdek var, değirmen yok, öğütülmüş kahve listede: satır listede görünür", async () => {
    own("moka-pot", "kahve-cekirdegi", "sut", "sut-kopurtucu");
    useUserStore.getState().addMissing(["filtre-kahve"]);
    await renderRouter("./app", { initialUrl: "/kahve/latte" });
    await fireEvent.press(screen.getByRole("button", { name: "Moka pot ile" }));

    expect(screen.getByLabelText("Öğütülmüş kahve, 15 g, eksik, Eksik: Kahve değirmeni, listede")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Eksikleri listeye ekle" })).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Öğütülmüş kahve, listeden çıkar" }));
    expect(listedIds()).toEqual([]);
  });

  test("çekirdek var, değirmen yok: toplu ekleme değirmeni ekler", async () => {
    own("moka-pot", "kahve-cekirdegi", "sut", "sut-kopurtucu");
    await renderRouter("./app", { initialUrl: "/kahve/latte" });
    await fireEvent.press(screen.getByRole("button", { name: "Moka pot ile" }));
    await fireEvent.press(screen.getByRole("button", { name: "Eksikleri listeye ekle" }));
    expect(listedIds()).toEqual(["kahve-degirmeni"]);
  });

  test("zorunlu eksikler tek tek eklenince toplu düğme kalkar", async () => {
    await renderRouter("./app", { initialUrl: "/kahve/latte" });
    for (const name of ["Espresso makinesi", "Süt köpürtücü", "Kahve çekirdeği", "Süt"]) {
      await fireEvent.press(screen.getByRole("button", { name: `${name}, listeye ekle` }));
    }
    expect(screen.queryByRole("button", { name: "Eksikleri listeye ekle" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Alışveriş listesini aç" })).toBeNull();
  });
});

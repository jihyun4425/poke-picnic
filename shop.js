const $ = (id) => document.getElementById(id);
const won = (n) => n.toLocaleString("ko-KR") + "원";
let items = [
  { id: 1, name: "피카츄 포근포근 인형", category: "인형", price: 25000 },
  { id: 2, name: "잠만보 낮잠 인형", category: "인형", price: 32000 },
  { id: 3, name: "팬텀 세라믹 머그컵", category: "리빙", price: 18000 },
  { id: 4, name: "이브이 미니 인형 키링", category: "키링", price: 14500 },
];
let cart = JSON.parse(localStorage.pokeBag || "{}"),
  likes = JSON.parse(localStorage.pokeLikes || "[]");
function update(id, delta) {
  cart[id] = Math.min(99, Math.max(0, (cart[id] || 0) + delta));
  localStorage.pokeBag = JSON.stringify(cart);
  bag();
}
function bag() {
  const list = items.filter((p) => cart[p.id]);
  $("count").textContent = list.reduce((n, p) => n + cart[p.id], 0);
  $("lines").innerHTML =
    list
      .map(
        ({ id, name, price }) =>
          `<article><div class="photo p${id}"></div><div>${name}<br><button aria-label="수량 줄이기" onclick="update(${id},-1)">−</button> ${cart[id]} <button aria-label="수량 늘리기" onclick="update(${id},1)">+</button></div><strong>${won(price * cart[id])}</strong></article>`,
      )
      .join("") || "<p>장바구니가 비어 있어요.</p>";
  $("total").textContent = won(
    list.reduce((n, p) => n + p.price * cart[p.id], 0),
  );
  $("order").disabled = !list.length;
}
function like(id) {
  likes = likes.includes(id) ? likes.filter((x) => x !== id) : [...likes, id];
  localStorage.pokeLikes = JSON.stringify(likes);
  render();
}
let category = "전체";
function filterBy(c) {
  category = c;
  $("query").value = "";
  render();
  $("shop").scrollIntoView();
}
function add(id) {
  $("detail").close();
  update(id, 1);
  $("basket").showModal();
}
function detail(id) {
  const p = items.find((x) => x.id === id);
  $("detail").innerHTML =
    `<button class="close" onclick="this.parentNode.close()" aria-label="닫기">×</button><div class="photo p${id}"></div><h2>${p.name}</h2><p>${won(p.price)}</p><button class="cta" onclick="add(${id})">장바구니 담기</button>`;
  $("detail").showModal();
}
function finish() {
  cart = {};
  localStorage.removeItem("pokeBag");
  bag();
  $("lines").textContent =
    "모의 주문을 완료했어요. 실제 결제나 배송은 진행되지 않아요.";
  $("basket").onclose = bag;
}
function render() {
  $("filters").innerHTML = ["전체", "인형", "리빙", "키링", "찜"]
    .map(
      (c) =>
        `<button aria-pressed="${category === c}" onclick="filterBy('${c}')">${c}</button>`,
    )
    .join("");
  $("grid").innerHTML =
    items
      .filter(
        (p) =>
          (category === "전체" ||
            category === p.category ||
            (category === "찜" && likes.includes(p.id))) &&
          p.name.includes($("query").value.trim()),
      )
      .map(
        ({ id, name, price }) =>
          `<div class="card"><button class="product" onclick="detail(${id})"><div class="photo p${id}"></div>${name}<strong>${won(price)}</strong></button><button class="heart" aria-label="${name} 찜" aria-pressed="${likes.includes(id)}" onclick="like(${id})">${likes.includes(id) ? "♥" : "♡"}</button><button class="plus" aria-label="${name} 담기" onclick="add(${id})">＋</button></div>`,
      )
      .join("") || "<p>해당 상품이 없어요.</p>";
}
render();
bag();
fetch(
  "https://ljujpfhgqzibvuuhwaln.supabase.co/rest/v1/products?select=id,name,category,price&order=id",
  { headers: { apikey: "sb_publishable_dhFkVW_ZwOwKvlYYS2muZQ_yDgzQ0hw" } },
)
  .then((r) => {
    if (!r.ok) throw Error(r.status);
    return r.json();
  })
  .then((rows) => {
    items = rows.filter(
      (p) =>
        Number.isInteger(p.id) &&
        p.id >= 1 &&
        p.id <= 4 &&
        Number.isInteger(p.price) &&
        !/[<>&"']/.test(p.name),
    );
    render();
    bag();
  })
  .catch(() => console.warn("저장된 상품 목록을 표시합니다."));

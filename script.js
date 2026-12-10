
// ===== ปรับเมนู รูปภาพ และราคาได้ในรายการนี้ =====
const MENU = [
  {
    id: 1,
    name: "ส้มตำไทย",
    cat: "ส้มตำ",
    desc: "เปรี้ยวหวาน กลมกล่อม",
    price: 45,
    img: "images/menu-somtam-thai.jpg",
    spicy: true,
  },
  {
    id: 2,
    name: "ส้มตำปูปลาร้า",
    cat: "ส้มตำ",
    desc: "นัวปลาร้า สไตล์อีสาน",
    price: 50,
    img: "images/menu-somtam-pu-plara.jpg",
    spicy: true,
  },
  {
    id: 3,
    name: "ตำข้าวโพดไข่เค็ม",
    cat: "ส้มตำ",
    desc: "ข้าวโพดหวาน ไข่เค็ม",
    price: 60,
    img: "images/menu-tam-khao-phot.jpg",
    spicy: true,
  },
  {
    id: 4,
    name: "ตำแตง",
    cat: "ส้มตำ",
    desc: "สดกรอบ แซ่บถึงใจ",
    price: 45,
    img: "images/menu-tam-taeng.jpg",
    spicy: true,
  },
  {
    id: 5,
    name: "ไก่ย่าง",
    cat: "ของย่าง",
    desc: "หอมเครื่องหมัก",
    price: 60,
    img: "images/menu-gai-yang.jpg",
    spicy: false,
  },
  {
    id: 6,
    name: "คอหมูย่าง",
    cat: "ของย่าง",
    desc: "นุ่ม ฉ่ำ เสิร์ฟพร้อมน้ำจิ้ม",
    price: 80,
    img: "images/menu-kho-mu-yang.jpg",
    spicy: false,
  },
  {
    id: 7,
    name: "ปีกไก่ย่าง",
    cat: "ของย่าง",
    desc: "ย่างร้อน ๆ",
    price: 20,
    img: "images/menu-peak-gai-yang.jpg",
    spicy: false,
  },
  {
    id: 8,
    name: "ข้าวเหนียว",
    cat: "เครื่องเคียง",
    desc: "ห่อเล็ก",
    price: 10,
    img: "images/menu-khao-niao.jpg",
    spicy: false,
  },
];
const SPICES = ["ไม่เผ็ด", "เผ็ดน้อย", "เผ็ดกลาง", "เผ็ดมาก", "เผ็ดที่สุด"];
const cart = {};
let filter = "ทั้งหมด";
let lastOrder = null;
let gpsCoords = null;
const $ = (id) => document.getElementById(id),
  money = (n) => "฿" + Number(n).toLocaleString("th-TH");
function renderFilters() {
  const cats = ["ทั้งหมด", ...new Set(MENU.map((x) => x.cat))];
  $("filters").innerHTML = cats
    .map(
      (c) =>
        `<button class="chip ${ filter === c ? "active" : "" }" onclick="filter='${c}';renderFilters();renderMenu()">${c}</button>`
    )
    .join("");
}
function renderMenu() {
  $("menu").innerHTML = MENU.filter(
    (x) => filter === "ทั้งหมด" || x.cat === filter
  )
    .map(
      (x) =>
        `<article class="food"><img src="${x.img}" alt="${ x.name }" loading="lazy" onerror="this.onerror=null;this.src='images/photo-placeholder.svg'"><div class="foodbody"><h3>${ x.name }</h3><div class="desc">${ x.desc }</div><div class="foodfoot"><span class="price">${money( x.price )}</span><button class="add" onclick="addItem(${ x.id })">+ เพิ่ม</button></div></div></article>`
    )
    .join("");
}
function addItem(id) {
  const p = MENU.find((x) => x.id === id);
  if (!cart[id]) cart[id] = { qty: 0, spice: "เผ็ดกลาง" };
  cart[id].qty++;
  renderCart();
}
function qtyChange(id, d) {
  cart[id].qty += d;
  if (cart[id].qty <= 0) delete cart[id];
  renderCart();
}
function setSpice(id, s) {
  cart[id].spice = s;
  renderCart();
}
function orders() {
  return MENU.filter((p) => cart[p.id]).map((p) => ({
    ...p,
    ...cart[p.id],
    sum: p.price * cart[p.id].qty,
  }));
}
function shipFee() {
  return { pickup: 0, near: 20, far: 35, other: 0 }[$("method").value] || 0;
}
function totals() {
  const food = orders().reduce((a, x) => a + x.sum, 0),
    ship = shipFee();
  return { food, ship, total: food + ship };
}
function renderCart() {
  const os = orders();
  $("count").textContent = os.reduce((a, x) => a + x.qty, 0);
  $("cart").innerHTML = os.length
    ? os
        .map(
          (x) =>
            `<div class="cartrow"><div><b>${x.name}</b><div class="sub">${money( x.price )} × ${x.qty} = ${money(x.sum)}</div>${ x.spicy !== false && x.spicy ? `<div class="spice">${SPICES.map( (s) => `<button class="${ x.spice === s ? "sel" : "" }" onclick="setSpice(${x.id},'${s}')">${s}</button>` ).join("")}</div>` : "" }</div><div class="qty"><button onclick="qtyChange(${ x.id },-1)">−</button><b>${x.qty}</b><button onclick="qtyChange(${ x.id },1)">+</button></div></div>`
        )
        .join("")
    : '<div class="empty">ยังไม่มีสินค้าในตะกร้า<br>เลือกเมนูที่ชอบได้เลยครับ</div>';
  const t = totals();
  $("foodTotal").textContent = money(t.food);
  $("shipTotal").textContent =
    shipFee() === 0 && $("method").value === "other"
      ? "รอยืนยัน"
      : money(t.ship);
  $("grandTotal").textContent =
    money(t.total) + ($("method").value === "other" ? " + ค่าส่งจริง" : "");
  $("lineBtn").disabled =
    $("emailBtn").disabled =
    $("excelBtn").disabled =
      !os.length;
  $("addressField").style.display =
    $("method").value === "pickup" ? "none" : "block";
}
function orderText(orderId) {
  const t = totals();
  const gps = gpsCoords
    ? `พิกัด GPS: https://www.google.com/maps?q=${gpsCoords.lat},${gpsCoords.lng}`
    : "พิกัด GPS: ยังไม่ได้ปักหมุด";
  return [
    `🌶️ ร้อยเอ็ดตำแหลก`,
    `เลขออเดอร์: ${orderId}`,
    `ชื่อลูกค้า: ${$("cust").value}`,
    `เบอร์โทร: ${$("tel").value}`,
    `วิธีรับ: ${ { pickup: "รับเองที่ร้าน", near: "จัดส่งระยะใกล้", far: "จัดส่งระยะไกล", other: "พื้นที่อื่น", }[$("method").value] }`,
    `ที่อยู่: ${$("address").value || "-"}`,
    gps,
    `หมายเหตุ: ${$("note").value || "-"}`,
    "----------------------",
    ...orders().map(
      (x) =>
        `${x.name} x ${x.qty}${x.spicy ? ` (${x.spice})` : ""} = ${x.sum} บาท`
    ),
    "----------------------",
    `ค่าอาหาร: ${t.food} บาท`,
    `ค่าส่ง: ${$("method").value === "other" ? "รอยืนยัน" : t.ship + " บาท"}`,
    `ยอดรวมเบื้องต้น: ${t.total} บาท`,
    "กรุณายืนยันออเดอร์และค่าส่งอีกครั้ง",
  ].join("\n");
}
function validate() {
  if (!orders().length) {
    alert("กรุณาเลือกอาหารก่อนครับ");
    return false;
  }
  if (!$("cust").value.trim() || !$("tel").value.trim()) {
    alert("กรุณากรอกชื่อลูกค้าและเบอร์โทร");
    return false;
  }
  if ($("method").value !== "pickup" && !$("address").value.trim()) {
    alert("กรุณากรอกที่อยู่จัดส่ง");
    return false;
  }
  return true;
}
function createOrder() {
  const id = "RET" + Date.now().toString().slice(-8);
  lastOrder = {
    id,
    status: "รอร้านยืนยัน",
    created: new Date().toLocaleString("th-TH"),
  };
  localStorage.setItem("retLastOrder", JSON.stringify(lastOrder));
  $(
    "orderStatus"
  ).innerHTML = `<b>เลขคำสั่งซื้อ: ${id}</b><br><span class="sub">สร้างรายการเมื่อ ${lastOrder.created}</span>`;
  $("statusControl").hidden = false;
  $("statusText").textContent = lastOrder.status;
  $("statusSelect").value = lastOrder.status;
  return id;
}
$("lineBtn").onclick = () => {
  if (!validate()) return;
  const id = createOrder();
  const msg = encodeURIComponent(orderText(id));
  window.open("https://line.me/R/msg/text/?" + msg, "_blank");
};
$("gpsBtn").onclick = () => {
  const status = $("gpsStatus");
  if (!navigator.geolocation) {
    status.textContent = "อุปกรณ์หรือเบราว์เซอร์นี้ไม่รองรับ GPS";
    return;
  }
  status.textContent = "กำลังค้นหาตำแหน่ง...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      gpsCoords = {
        lat: pos.coords.latitude.toFixed(6),
        lng: pos.coords.longitude.toFixed(6),
      };
      const url = `https://www.google.com/maps?q=${gpsCoords.lat},${gpsCoords.lng}`;
      $("mapLink").href = url;
      $("mapLink").hidden = false;
      status.textContent = `ปักหมุดแล้ว: ${gpsCoords.lat}, ${gpsCoords.lng}`;
      if (!$("address").value.trim()) $("address").value = "พิกัด GPS: " + url;
    },
    (err) => {
      status.textContent =
        err.code === 1
          ? "ยังไม่ได้รับอนุญาตให้ใช้ตำแหน่ง กรุณาอนุญาต GPS ในเบราว์เซอร์"
          : err.code === 2
          ? "ไม่สามารถระบุตำแหน่งได้ กรุณาลองใหม่"
          : "ค้นหาตำแหน่งนานเกินไป กรุณาลองใหม่";
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
  );
};
$("emailBtn").onclick = async () => {
  if (!validate()) return;
  const id = createOrder();
  const btn = $("emailBtn");
  btn.disabled = true;
  btn.textContent = "กำลังส่งอีเมล...";
  const body = orderText(id);
  try {
    const response = await fetch(
      "https://formsubmit.co/ajax/sonthepsaenghwang5@gmail.com",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `ออเดอร์ใหม่ ${id} | ร้อยเอ็ดตำแหลก`,
          _template: "table",
          _captcha: "false",
          message: body,
          customer: $("cust").value,
          phone: $("tel").value,
          order_id: id,
          gps: gpsCoords
            ? `https://www.google.com/maps?q=${gpsCoords.lat},${gpsCoords.lng}`
            : "ไม่ได้แนบพิกัด",
        }),
      }
    );
    const result = await response.json();
    if (!response.ok || result.success === false)
      throw new Error(result.message || "ส่งไม่สำเร็จ");
    alert(
      "ส่งรายการไปยังอีเมลร้านแล้ว หากเป็นการใช้งานครั้งแรก กรุณาตรวจสอบอีเมลเพื่อยืนยันการเปิดรับออเดอร์"
    );
    btn.textContent = "ส่งออเดอร์เข้าอีเมลแล้ว";
  } catch (err) {
    alert(
      "ยังส่งอีเมลไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ต หรือใช้ LINE เป็นช่องทางสำรอง ข้อความ: " +
        err.message
    );
    btn.disabled = false;
    btn.textContent = "✉️ ส่งออเดอร์เข้าอีเมลร้าน";
  }
};
$("excelBtn").onclick = () => {
  if (!validate()) return;
  const id = createOrder();
  const t = totals();
  const rows = [
    ["ร้าน", "ร้อยเอ็ดตำแหลก"],
    ["เลขออเดอร์", id],
    ["วันที่", new Date().toLocaleString("th-TH")],
    ["ชื่อลูกค้า", $("cust").value],
    ["เบอร์โทร", $("tel").value],
    ["วิธีรับ", $("method").value],
    ["ที่อยู่", $("address").value],
    [
      "พิกัด GPS",
      gpsCoords
        ? `https://www.google.com/maps?q=${gpsCoords.lat},${gpsCoords.lng}`
        : "ไม่ได้แนบพิกัด",
    ],
    ["หมายเหตุ", $("note").value],
    [],
    ["เมนู", "จำนวน", "ความเผ็ด", "ราคาต่อหน่วย", "รวม"],
  ];
  orders().forEach((x) =>
    rows.push([x.name, x.qty, x.spicy ? x.spice : "-", x.price, x.sum])
  );
  rows.push(
    [],
    ["ค่าอาหาร", "", "", "", t.food],
    ["ค่าส่ง", "", "", "", $("method").value === "other" ? "รอยืนยัน" : t.ship],
    ["ยอดรวมเบื้องต้น", "", "", "", t.total]
  );
  const csv =
    "\uFEFF" +
    rows
      .map((r) =>
        r.map((v) => '"' + String(v ?? "").replace(/"/g, '""') + '"').join(",")
      )
      .join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ออเดอร์_${id}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
$("method").addEventListener("change", renderCart);
$("statusSelect").addEventListener("change", (e) => {
  if (!lastOrder) {
    try {
      lastOrder = JSON.parse(localStorage.getItem("retLastOrder"));
    } catch (_) {}
  }
  if (lastOrder) {
    lastOrder.status = e.target.value;
    localStorage.setItem("retLastOrder", JSON.stringify(lastOrder));
    $("statusText").textContent = lastOrder.status;
  }
});
try {
  lastOrder = JSON.parse(localStorage.getItem("retLastOrder"));
  if (lastOrder) {
    $(
      "orderStatus"
    ).innerHTML = `<b>เลขคำสั่งซื้อ: ${lastOrder.id}</b><br><span class="sub">สร้างรายการเมื่อ ${lastOrder.created}</span>`;
    $("statusControl").hidden = false;
    $("statusText").textContent = lastOrder.status;
    $("statusSelect").value = lastOrder.status;
  }
} catch (_) {}
renderFilters();
renderMenu();
renderCart();

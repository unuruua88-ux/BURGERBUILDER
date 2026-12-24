# 🍔 Бургер Бүтээгч (Burger Builder)

**[Монгол](#монгол) · [English](#english)**

**🌐 Сайт / Live site:** https://burger-build-ten.vercel.app

## Монгол

[![Бургер Бүтээгч](docs/screenshot.png)](https://burger-build-ten.vercel.app)

Орцоо сонгоод өөрийн бургерийг бүтээж, хүргэлтээр захиалах React апп.

### Боломжууд

- **Бургер бүтээх:** мах, бяслаг, салат, улаан лооль нэмж хасахад бургерийн зураг шууд шинэчлэгдэнэ.
- **Хүргэлтийн захиалга:** нэр, утас, хаяг (дүүрэг, хороо, байр), төлбөрийн хэлбэрийг бөглөж баталгаажуулна.
- **Захиалга хянах:** Баталгаажсан → Бэлтгэж байна → Хүргэлтэд гарсан → Хүргэгдсэн.
- **Оноо ба сугалаа:** 10,000₮-өөс дээш захиалга бүрт 10 оноо, 10 оноогоор Шинэ жилийн супер шагналын сугалаа.
- **Хоёр хэл:** Монгол (₮) болон English ($).

**Захиалгын хуудас:** хүргэлтийн мэдээлэл бөглөж, захиалгаа баталгаажуулна.

![Захиалгын хуудас](docs/checkout.png)

**Захиалгыг хянах:** захиалга аль шатандаа явж байгаа, хэзээ хүргэгдэх, хэдэн оноо авсныг харуулна.

![Захиалгыг хянах](docs/tracking.png)

**Захиалгууд:** бүх захиалгаа төлөв, хаяг, үнийн хамт харж, "Хянах" товчоор аль ч захиалгынхаа явцыг нээнэ.

![Захиалгууд](docs/orders.png)

**Миний бүртгэл:** цуглуулсан оноо, сугалаа, онооны түүхээ харна.

![Миний бүртгэл](docs/account.png)

### Компьютер дээрээ ажиллуулах

```bash
npm install
npm start
```

Дараа нь браузераар http://localhost:3000 хаягийг нээнэ.

### Байршуулалт

`master` салбар руу push хийх бүрт [Vercel](https://vercel.com) сайтыг автоматаар шинэчилнэ.

> Захиалга, оноо, сугалаа нь хэрэглэгчийн браузерт (localStorage) хадгалагддаг сургалтын хувилбар юм.

---

## English

[![Burger Builder](docs/screenshot-en.png)](https://burger-build-ten.vercel.app)

A React app for building your own burger from ingredients and ordering it for delivery.

### Features

- **Build a burger:** add or remove meat, cheese, salad and tomato and the burger preview updates instantly.
- **Delivery checkout:** enter your name, phone, address (district, khoroo, building) and payment method, then confirm.
- **Order tracking:** Confirmed → Preparing → On the way → Delivered.
- **Points and lottery:** earn 10 points on every order of 10,000₮ or more; 10 points buy a ticket for the New Year super-prize lottery.
- **Two languages:** Mongolian (₮) and English ($, converted from tugrug at a fixed rate).

**Checkout page:** fill in the delivery details and confirm the order.

![Checkout page](docs/checkout-en.png)

**Order tracking:** see which stage your order is at, when it will arrive and how many points you earned.

![Order tracking](docs/tracking-en.png)

**Orders:** see all your orders with their status, address and price, and open any order's progress with "Track".

![Orders](docs/orders-en.png)

**My account:** see your points, lottery tickets and points history.

![My account](docs/account-en.png)

### Run locally

```bash
npm install
npm start
```

Then open http://localhost:3000 in your browser.

### Deployment

Every push to the `master` branch redeploys the site automatically on [Vercel](https://vercel.com).

> This is a learning project: orders, points and tickets are stored in the user's browser (localStorage).

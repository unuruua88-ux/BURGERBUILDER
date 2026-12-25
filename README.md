# 🍔 Бургер Бүтээгч (Burger Builder)

**[Монгол](#монгол) · [English](#english)**

**🌐 Сайт / Live site:** https://burger-build-ten.vercel.app

**💻 GitHub репо / Repository:** https://github.com/unuruua88-ux/BURGERBUILDER

## Монгол

[![Бургер Бүтээгч](docs/screenshot.png)](https://burger-build-ten.vercel.app)

Орцоо сонгоод өөрийн бургерийг бүтээж, хүргэлтээр захиалах React апп.

### Боломжууд

- **Бургер бүтээх:** мах, бяслаг, салат, улаан лооль нэмж хасахад бургерийн зураг шууд шинэчлэгдэнэ.
- **Хүргэлтийн захиалга:** нэр, утас, хаяг (дүүрэг, хороо, байр), төлбөрийн хэлбэрийг бөглөж баталгаажуулна.
- **Захиалга хянах:** Баталгаажсан → Бэлтгэж байна → Хүргэлтэд гарсан → Хүргэгдсэн.
- **Оноо ба сугалаа:** 10,000₮-өөс дээш захиалга бүрт 10 оноо, 10 оноогоор Шинэ жилийн супер шагналын сугалаа.
- **Хоёр хэл:** Монгол (₮) болон English ($).

**Хэл солих:** баруун дээд буланд байрлах **MN / EN** товчоор хэлээ сонгоно. English сонгоход бүх текст англи болж, үнэ доллараар ($) харагдана. Сонгосон хэл хадгалагдана.

![Хэл солих товч](docs/language.png)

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

### Нэвтрэх / Бүртгүүлэх (Firebase Auth)

Толгой хэсгийн **Нэвтрэх** товчоор имэйл, нууц үгээр бүртгүүлж эсвэл нэвтэрнэ. Үүнийг ажиллуулахын тулд:

1. [Firebase Console](https://console.firebase.google.com/) дээр төсөл үүсгээд **Web app** нэмнэ.
2. **Authentication → Sign-in method** хэсэгт **Email/Password**-г идэвхжүүлнэ.
3. `.env.example`-ийг `.env` нэрээр хуулж, **Project settings → Your apps → SDK setup and configuration** доторх утгуудаар бөглөнө.
4. `npm start`-ийг дахин ажиллуулна (`.env` зөвхөн эхлэхэд уншигддаг).

`.env` нь `.gitignore`-д орсон тул git-д орохгүй. Vercel дээр мөн адил хувьсагчдыг **Settings → Environment Variables** хэсэгт нэмнэ.

Firebase тохируулсан үед захиалга өгөхийн өмнө нэвтрэх шаардлагатай. Захиалга бүр нэвтэрсэн хэрэглэгчийн `userId`-тай **Cloud Firestore**-ийн `orders` цуглуулгад хадгалагдана. **Захиалгууд** хуудас нь нэвтэрсэн хэрэглэгчийн бүх төхөөрөмж дээрх захиалгыг Firestore-оос уншина. Үүний тулд:

1. **Firestore Database → Create database** дарж өгөгдлийн сан үүсгэнэ.
2. **Rules** хэсэгт [firestore.rules](firestore.rules) файлын агуулгыг хуулж **Publish** дарна. Ингэснээр хэрэглэгч бүр зөвхөн өөрийн захиалгыг харна.

### Туршилтын өгөгдөл устгах

Туршиж байхдаа хийсэн захиалга, оноо, сугалааг нэг товчоор цэвэрлэж болно.

![Хөгжүүлэлтийн хэрэгсэл](docs/devtools.png)

1. `npm start`-аар ажиллуулаад **Миний бүртгэл** хуудсыг нээнэ.
2. Хуудасны хамгийн доор байрлах **🗑️ Туршилтын өгөгдөл устгах** товчийг дарна.
3. Баталгаажуулах асуултад **OK** дарахад өгөгдөл устаж, хуудас дахин ачаална.

| Устгана | Үлдээнэ |
| --- | --- |
| Бүх захиалга | Хүргэлтийн маягтад хадгалсан нэр, утас, хаяг |
| Бүх бүртгэл, оноо, сугалаа | Сонгосон хэл (MN / EN) |
| Нэвтэрсэн төлөв, бүтээж байсан бургер | |

Товч зөвхөн `npm start` (хөгжүүлэлтийн горим) үед харагдана. `npm run build` хийсэн хувилбарт болон Vercel дээрх сайтад огт харагдахгүй, тиймээс жинхэнэ хэрэглэгчид санамсаргүй дарах боломжгүй. Уг үйлдлийг буцаах боломжгүй.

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

**Language switch:** pick a language with the **MN / EN** buttons in the top-right corner. In English all text is translated and prices are shown in dollars ($). Your choice is remembered.

![Language switch](docs/language.png)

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

### Log in / Sign up (Firebase Auth)

The **Log in** button in the header lets you sign up or log in with email and password. To make it work:

1. Create a project in the [Firebase Console](https://console.firebase.google.com/) and add a **Web app**.
2. Enable **Email/Password** under **Authentication → Sign-in method**.
3. Copy `.env.example` to `.env` and fill it in with the values from **Project settings → Your apps → SDK setup and configuration**.
4. Restart `npm start` (`.env` is only read at startup).

`.env` is listed in `.gitignore`, so it never goes into git. On Vercel, add the same variables under **Settings → Environment Variables**.

When Firebase is configured, you must log in before placing an order. Each order is saved to the `orders` collection in **Cloud Firestore** with the signed-in user's `userId`, and the **Orders** page reads that user's orders from every device. To set it up:

1. Create a database under **Firestore Database → Create database**.
2. Paste the contents of [firestore.rules](firestore.rules) under **Rules** and click **Publish**, so each user can see only their own orders.

### Clearing test data

You can wipe the orders, points and tickets you made while testing with one button.

![Developer tools](docs/devtools-en.png)

1. Start the app with `npm start` and open the **My account** page.
2. Click **🗑️ Clear test data** at the very bottom of the page.
3. Confirm with **OK**. The data is deleted and the page reloads.

| Deleted | Kept |
| --- | --- |
| All orders | Name, phone and address saved in the delivery form |
| All accounts, points and tickets | Chosen language (MN / EN) |
| Login state and the burger in progress | |

The button appears only in development mode (`npm start`). It is not part of the `npm run build` output or the Vercel site, so real visitors can never click it by accident. This action cannot be undone.

### Deployment

Every push to the `master` branch redeploys the site automatically on [Vercel](https://vercel.com).

> This is a learning project: orders, points and tickets are stored in the user's browser (localStorage).

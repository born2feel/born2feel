![born2feel — backend, interfaces and automation](assets/contour-print.svg)

## Inside honeynet

I wanted to see what happens *after* a bot logs in. [**honeynet**](https://github.com/born2feel/honeynet) gives it a simulated Linux shell. A Go service records the commands in SQLite, and a React dashboard plays them back in order.

<details>
<summary>Watch the replay · SSH</summary>

![A simulated bot checks the kernel and CPU in the honeynet dashboard](assets/honeynet-replay.gif)

</details>

## Selected builds

**[BookIt](https://github.com/born2feel/bookit)** · Telegram booking  
Clients pick a free slot. The owner handles bookings and days off in the same chat. Built with Python, aiogram and SQLAlchemy.

**[Salon Mini App](https://github.com/born2feel/miniapp)** · Client account  
An Angular and TypeScript app for visits, loyalty cards and bookings.

[**Open the salon demo ↗**](https://born2feel.github.io/miniapp/?demo=1)

**[Kraken Tracker](https://github.com/born2feel/kraken-tracker)** · Market data  
A Python CLI collects daily candles and plots price and volume. GitHub Actions keeps the dataset up to date.

## Toolkit

| Area | Technologies |
| :--- | :--- |
| **Languages** | Go, Python, TypeScript, Java, Rust |
| **Interfaces** | React, Angular, RxJS, aiogram |
| **Storage** | PostgreSQL, SQLite, SQLAlchemy, Alembic |
| **Build & test** | Docker Compose, GitHub Actions, pytest, Maven |

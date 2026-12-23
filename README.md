![born2feel · Backend engineering · Rust, Go and distributed systems](assets/interwoven.png)

I build tools for replaying what happens on a server, from a single retry during a rollout to an entire SSH session.

## [Interleave](https://github.com/born2feel/interleave) · One request, two orders

How can two working versions of a service create a duplicate order? The old worker saves `req:42`, but its reply gets lost. The client retries during an upgrade. The new worker checks for `order:42`, finds nothing and places the order again.

I tested 112 scenarios in my Rust simulator. **24 produced duplicates** (red ×). When the new version read and wrote both keys, the same 112 scenarios passed.

[![New key only produced duplicate orders in 24 of 112 simulated cases. Reading and writing both keys produced none in the same 112 cases.](assets/orders.png)](https://github.com/born2feel/interleave/blob/main/docs/design.md)

[Run the experiment](https://github.com/born2feel/interleave#run-the-experiment) · [Why 24 cases fail](https://github.com/born2feel/interleave/blob/main/docs/design.md#independent-check-of-the-sweep) · [Roadmap](https://github.com/born2feel/interleave/blob/main/ROADMAP.md)

## [honeynet](https://github.com/born2feel/honeynet) · What happens after login?

I wanted to see the first commands a bot runs after it gets a shell. My Go honeypot gives it a simulated Linux machine, records each command in SQLite and replays the session in a React dashboard.

<details>
<summary>Watch an SSH session replay · synthetic traffic</summary>

![A simulated bot checks the kernel and CPU in the honeynet dashboard](assets/honeynet-replay.gif)

</details>

## Other projects

**[COSA](https://github.com/born2feel/cosa)** · A self-hosted Rust assistant. While a local model generates a reply, the server can still answer status checks and run calculations. [Try the offline demo](https://github.com/born2feel/cosa#quick-start)

**[BookIt](https://github.com/born2feel/bookit)** · A Telegram booking bot built with Python and SQLAlchemy. Clients book a slot, and the owner manages appointments and days off in the same chat. [View the booking flow](https://github.com/born2feel/bookit#screenshots)

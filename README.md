<div align="center">
<br>

*somewhere, a machine is still waiting for a reply.*

<details>
<summary><samp>follow request 42</samp></summary>
<div align="left">

```text
t=1  A/V1  created order #1, wrote req:42, reply lost
t=3  worker B switched to V2
t=5  timeout, retrying request 42
t=5  B/V2  created order #2, wrote order:42
t=6  client received reply
```

One reply. Two orders. When I made v2 check both keys, the retry found the original order. [Run the experiment](https://github.com/born2feel/interleave#run-the-experiment)

</div>
</details>

<br>
</div>

**[interleave](https://github.com/born2feel/interleave)** &nbsp; <sub>rust</sub><br>
A simulator for bugs that only show up when two versions of a service run together.

**[honeynet](https://github.com/born2feel/honeynet)** &nbsp; <sub>go</sub><br>
I gave bots a fake Linux shell because I wanted to see [what they'd type first](https://github.com/born2feel/born2feel/blob/main/assets/honeynet-replay.gif).

**[cosa](https://github.com/born2feel/cosa)** &nbsp; <sub>rust</sub><br>
A self-hosted assistant that can do the math while the language model is busy.

**[bookit](https://github.com/born2feel/bookit)** &nbsp; <sub>python</sub><br>
A Telegram bot for booking appointments and managing days off in the same chat.

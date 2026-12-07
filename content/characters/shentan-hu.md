---
character_key: shentan-hu
deliverables:
  - public/characters/shentan-hu/shentan-hu_waiting.png     # 960 x 1080, transparent
  - public/characters/shentan-hu/shentan-hu_delighted.png   # 960 x 1080, transparent
  - public/characters/shentan-hu/shentan-hu_token.png       # 512 x 512, transparent
status: art delivered 2026-11-27 as three green-screen JPGs (sources in _staging, git-ignored), cut out with cutout.mjs --bg green (fit 0.95: the tail makes him wide). The delighted pose's lens showed the green screen, so it's now partly see-through, which reads as glass over the café. Seeded on dev 2026-11-27, once a day. 瓜瓜 asked for a detective fox like a book character she loves; this is an ORIGINAL snow-fox detective, deliberately unlike any published character (no brown trench coat, checked deerstalker, checked scarf, monocle or lollipop). Never attach a published character's art as a reference.
reference_images:
  - public/shop/shop.png
  - public/kitchen/chef_idle.png
  - public/paw-prints/shrewy_paw.png
  - public/characters/li-bai/li-bai_waiting.png
---

# 神探狐 (Detective Fox) Café visitor

Reference images (in attached order):

1. Café. The room he visits. A soft, hand-painted isometric storybook café in warm cream and butter-yellow, with sage-green accents (the door, the register, the towel), honey-coloured wood and gentle brown linework. Match this style and palette exactly.
2. Shrewy. The game's chef, a chubby grey tabby cat in a white chef hat and a sage-green apron. Match his proportions and finish: a big round head about a third of his height, a small soft body, rosy cheeks, clean soft outlines, gentle shading, no harsh shadows. Detective Fox is an animal character like Shrewy.
3. Shrewy's paw stamp. Another character's token. A round sage-green badge with a cream paw, a chef hat and small sparkles. Detective Fox's token should feel like a matching set: the same round badge shape and finish, in his own colours and motif.
4. Li Bai (an approved visitor). Another visitor to the same café. Match his size, chibi proportions, line weight and finish, so they look like they belong to one game.

Prompt:

Draw Detective Fox (神探狐), a clever little snow-fox detective who loves sweet treats, as a visitor to the café in image 1. Use the same soft, hand-painted storybook style as images 1, 2 and 4. He's an original cute character for a children's Chinese-learning game. Don't model him on any existing book, cartoon, film or video game character, especially not any existing detective fox, and don't copy any existing art style.

Detective Fox: a small, round, fluffy snow fox standing on two legs, with Shrewy's chibi proportions (image 2): a big round head about a third of his height, a small soft body and a big fluffy tail. Pure white fur with soft cream shading, pointed ears with pale pink insides, a small black nose, rosy cheeks and big bright amber eyes full of curiosity.

- A navy-blue beret tilted to one side.
- A short navy-blue cape over his shoulders, fastened at the neck with a small round gold badge shaped like a star.
- His props: a big round magnifying glass with a honey-wood handle, and a small red notebook.

Keep him clearly different from any existing detective character: **no** trench coat, no brown coat, no checked or plaid hat, no deerstalker, no scarf, no waistcoat or tie, no monocle, no pipe and no lollipop.

Not allowed: no cups, mugs, bottles or anything to drink from, no weapons, nothing scary. This is a children's game.

Draw three separate images:

1. **Waiting** (`shentan-hu_waiting.png`): standing, facing us in a three-quarter view turned slightly to the left. He holds the magnifying glass up near one eye, peering through it with a curious, hopeful smile, as if inspecting the menu before he orders; the notebook is tucked under his other arm. Full body, both feet on the ground, tail curling beside him.
2. **Delighted** (`shentan-hu_delighted.png`): the same character, at the same size and in the same spot on the canvas. He's thrilled with his treat: eyes curved shut with joy, a big smile, the magnifying glass raised up beside his head like he just solved the case, tail swishing happily. A few small golden sparkles near the magnifying glass. Keep the raised arm, the magnifying glass and the tail close to his body: a wide pose makes both sprites smaller in the game.
3. **Token** (`shentan-hu_token.png`): his payment, a clue card. A round badge in the same shape and finish as image 3, in navy and cream with gold accents: a gold magnifying glass in the middle with a small white fox paw print inside the lens, plus one or two sparkles. Keep it simple and bold so it still reads as a tiny icon.

Technical:

- **Waiting and Delighted:** 960 × 1080 px PNG with a real transparent background (alpha), not a white or checkerboard background.
  - Full body, centred left to right. The feet sit about 30 px above the bottom edge, and the top of the beret or ears about 40 px below the top edge.
  - Both images use the same scale and feet position, so swapping one for the other doesn't make him jump.
- **Token:** 512 × 512 px PNG with a real transparent background. The round badge fills about 90% of the canvas, centred.
  - It must still read at 28 px wide, and still read when shown in grey at one-third opacity (that's how a spent token looks). So use big, simple shapes and strong contrast.
- **Small on screen:** in the game the character is shown only about 220 px wide over the café. Keep shapes big and clear, and avoid fine detail that would turn to mush.
- **Isolated only:** no background, floor, shadow on a floor, room, speech bubble or dialogue box. The game draws the café and his speech bubble itself.
- **No text anywhere:** no letters, Chinese characters, names, labels, question marks or watermark. On the notebook, use soft wavy strokes that only suggest writing.
- **White fur on a background:** if you can't give real transparency, use a flat pure green background (#00FF00) with nothing else on it, never white and never a checkerboard (white fur would vanish into a white background).

---

## Copy for Shop Admin (not for the design agent)

Enter in Shop Admin → Café Characters. Line format in the admin form: `English | 中文`, one per row. The speech bubble is small (about 13 Chinese characters per line), so keep lines to about 24 Chinese characters or 60 English characters.

- **Key:** `shentan-hu`
- **Name:** Detective Fox | 神探狐
- **Intro:** A clever snow-fox detective. Sweets help him think! | 聪明的雪狐小侦探，吃甜食脑子转得快！
- **Token name:** clue card | 线索卡
- **Paths:** token `/characters/shentan-hu/shentan-hu_token.png`; waiting `/characters/shentan-hu/shentan-hu_waiting.png`; delighted `/characters/shentan-hu/shentan-hu_delighted.png`
- **Visits:** once a day (owner, 2026-11-27); the owner tunes this in prod Shop Admin

**Ordering**
```
Shh! I'm on a case. Something sweet for my brain, please! | 嘘！我在查案，先来点甜的补补脑。
The clues point to strawberries! A strawberry treat, please. | 线索指向草莓！今天想吃草莓甜点。
I've searched everywhere. Macarons are still the best! | 我用放大镜找了一圈，还是马卡龙最好吃！
```

**After being served**
```
Case closed! Here's a clue card for you. | 案子破啦！送你一张线索卡。
So sweet! My brain is spinning faster already! | 甜甜的，我的脑子转得更快了！
Thank you, my little assistant! | 谢谢你，我的小助手！
```

**When sent away**
```
No problem. I'll go look for clues. | 没关系，我先去找找线索。
I'll be back. The case isn't solved yet! | 我还会再来的，案子还没破呢！
```

**Token content (字谜, riddle only).** Each 线索卡 carries one classic Chinese character riddle (猜一个字), riddle only, like Mom's math sheets. The child "solves the case" by guessing the character.

| Title | Text |
|---|---|
| 线索一 | 猜一个字：两个月亮。 |
| 线索二 | 猜一个字：千里相逢。 |
| 线索三 | 猜一个字：一口咬掉牛尾巴。 |
| 线索四 | 猜一个字：十张口，一颗心。 |
| 线索五 | 猜一个字：大口吃小口。 |
| 线索六 | 猜一个字：一人一张口，口下长只手。 |
| 线索七 | 猜一个字：一边是红，一边是绿；一边喜风，一边喜雨。 |
| 线索八 | 猜一个字：有水能养鱼虾，有土能种庄稼，有人不是你我，有马跑遍天下。 |

**Answer key (for parents only; not entered in the game):**

| Title | Answer | Why |
|---|---|---|
| 线索一 | 朋 | 两个"月"并排 |
| 线索二 | 重 | "千"和"里"合在一起 |
| 线索三 | 告 | "牛"去掉尾巴，下面加"口" |
| 线索四 | 思 | "十"和"口"组成"田"，下面是"心" |
| 线索五 | 回 | 大"口"里面有个小"口" |
| 线索六 | 拿 | "人"、"一"、"口"组成"合"，下面是"手" |
| 线索七 | 秋 | "火"是红的、喜风；"禾"是绿的、喜雨 |
| 线索八 | 也 | 加"氵"是池，加"土"是地，加"亻"是他，加"马"是驰 |

**Orders (owner's dev settings, 2026-12-07; also the difficulty level for future characters).** The strawberry dishes are pinned to their strawberry kind (草莓糖粉甜甜圈 = strawberry + sugar sprinkles). 彩虹马卡龙 is a mystery food:

- 草莓甜甜圈 + 草莓奶昔 + 草莓松饼 → 1 线索卡
- 草莓奶昔 + 彩虹马卡龙 → 1
- 草莓奶油蛋糕 + 草莓糖粉甜甜圈 + 草莓松饼 + 彩虹马卡龙 → 2

# The `i` in `wig`

By imajes · December 2026

On my desk is a tidbyt. It’s called fido and, well, now it runs [Tronbyt](https://github.com/tronbyt/server). Quite a lot of what I have on there is for the *very good reason* that it looks pretty. I can happily watch a little pixelated log burn for ages.

I’d quite like to be able to finish reading a sentence of the news, though.

So I thought, let’s just slow the scroll a bit. I mean, that should do it. That was pretty much the extent of the plan. But then I got stuck on the `i` in `wig`.

---

I am not a designer. I’ve not been to art school and, as far as I can make out, I still don’t entirely understand how to drive Illustrator and create beautiful curves to get my point across. But even without those core skills, I still seem to know a bit about type. It started when I spent a happy week playing with woodcuts, type and a couple of really awesome letterpresses. And I mean actual *type*. I could hold a letter in my hand, raised on the end of a little piece of metal. I almost bought a press of my own, in fact, but the family vetoed it. Probably a good idea.

So along the way, having learned a bit about the anatomy of type, about the ways glyphs can maybe sit together, and because the hack wasn’t really working, even a little bit… I resigned myself to trying to figure out a way to fix things. My journey to Fido Six had begun.

You see, in Tom Thumb, the `i` gets just as much room as the `w`. Four columns apiece. (Side note. Now I’m stuck seeing letters in matrix grids. I even have grid references. 🤦) Anyhow, one of those columns is reserved for the spacing after the letter, which, when you’ve only got 64 to play with, seems quite an extravagance. I wondered how much of it I could get away with losing.

<!-- wig and bead -->

*Fig. 1. Spacing.* The middle row was my experiment. I took the space out after each letter. I guess that might have been too optimistic. Just look at what happens between the `b` and the `e`. That’s not going to work!

Well, that depends on the letter. It also depends on what’s next to it. Maybe I could take two columns back from the `i` and give one to the `w`. I liked the wider `w`, and `wig` was still a column shorter. An improvement.

I kept asking to see the word `balcony`. You can spend ages looking at an enormous drawing of a glyph on a proper display and be quite pleased with it. Put it on a 64 × 32 display, squished between two other letters, and then it sticks out like a sore thumb.

Hmm. Where next?

---

By Christmas I had a webcam pointed at the thing, bits of tape on the desk so I could line it all up again, and at one point all the lights in the room turned off. I started mapping each pixel, looking directly at how each dot was rendered. I was curious how much of a difference it would make if I could turn a single dot down a bit.

<!-- coffee -->

*Fig. 2. Light.* Just the foot of each `f` changes.

That little dot on the bottom left of the `f` took some explaining. It didn’t save any space. I just thought it might make the letter look more like an `f`. See, sometimes a font has to be clear in print, in a Word doc, on an overhead display or on a road sign. But sometimes it needs to work in a scrolling pixel grid that needs hints as to what the whole word is more than it needs perfect shapes.

Take the two `r`s in `rerun`. I’d been going back and forth over which `r` I liked better. It took me a while to ask why on earth I had to pick one.

<!-- rerun -->

*Fig. 3. Contextual forms.* Both take up exactly the same space. Look at the tip of each `r`.

In `Friday`, there’s room to tuck the `r` a column closer to the `F`. That’s kerning. But in `rerun`, moving the letters closer together was about the last thing I wanted to do. The second `r` was already in danger of running into the upright of the `u`. So I turned down the last dot on its arm a bit. The first one, next to the `e`, is quite happy as it is.

And then I started worrying about what was underneath the letters.

I’d allowed five rows down to the baseline, which left precisely one for anything that dangled below it. I wondered what would happen if we made it four and two. The first thing I got back was a `y` with a longer tail.

Well, no. I liked the `y`. I just wanted the whole thing moved down a row.

<!-- baseline -->

*Fig. 4. The baseline.* Watch the `g` in `game`. Add Friday to the notice & the top of the `F` gets in the way.

Which meant I had to know where the words on the next line were going to end up before I could finish drawing the first one. Even an extra space between two words down there could change what was directly underneath the tail. So once the lines are set, the reader looks under each `g`, `j`, `p`, `q` and `y`. If there’s room, down it goes.

Somewhere in all of this, after spending a few weeks in this rabbit hole, a few hacks had turned into a typeface. I called it Fido Six. You’ve met fido. Six is how many rows I had to work in.

I rather doubt I’m done. I’d still like to see what happens if I let the dot on an exclamation mark pulse ever so slightly. Would I read it with a bit more emphasis? Or would I just sit there watching the dot? I did, after all, spend quite a while watching a log burn.

And I’m curious whether a hint of color would help where two letters almost touch. In the meantime, I fully expect to be halfway through reading the news one morning and find I’ve got another `balcony` on my hands. I’ll be back fiddling with a glyph I was quite sure I’d finished.

> What I wanted was to glance over from my desk, pick up a line of text and find my way to the next one without having to stop and decipher it. Sometimes that meant giving a word a bit more room. Sometimes it meant leaving a whole line alone.

There’s only so far you can spread the words out before it gets difficult to tell which ones belong together. So if I can share a few spare dots between the spaces, I do. Otherwise I leave the line a bit short. And if I can fit “I’ll be home in ten” on one line, I get to do this.

<!-- Home display -->

*Fig. 5. White space.* [Read the same message in both faces](#read/messages/home)

I spent all that time trying to get another line onto the display. One of my favorite things to do with it is leave it blank.

## A word of thanks

I’d get a word looking just right, put it next to Tom Thumb and go back and change it again. I still think Tom Thumb wins on [the late train](#read/messages/two-stops).

Thank you, Brian Swetland and Robey Pointer, for showing how much you can do with six rows of dots, and for sharing Tom Thumb so freely. You left the rest of us room to tinker.

[Robey’s account of how Tom Thumb came to be](https://robey.lag.net/2010/01/23/tiny-monospace-font.html) is well worth a read.

## Colophon

Fido Six is a bitmap typeface by imajes for 64 × 32 LED displays. I worked with Codex on the drawings, the Pixlet renderer and the tools I used to compare them. The [specimen](#specimen) shows all 95 printable ASCII characters and [the letters that change in context](#specimen/context).

The headings on this site are set in DM Serif Display and the text in Karla. The dots, including the lettering at the top of the page, are Fido Six.

[Get the font and example code](#pixlet) · [Credits and licenses](./notices.txt)

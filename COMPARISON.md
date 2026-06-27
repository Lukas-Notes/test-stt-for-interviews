# Transcription comparison — `DJI_20260314144745_0003_D.transcription.json`

Audio: longest interview (_0003_D, two British girls, ~7:26).

## Scorecard

| Provider | Model | Words | Speakers | Word ts | Seg ts | Cutting? | Segs | Wall |
|---|---|--:|--:|:--:|:--:|:--:|--:|--:|
| whisperx (existing) | whisperx | 1326 | — | ✅ | ✅ | ✅ | 192 | — |
| assemblyai-3pro | universal-3-pro | 1189 | 2 | ✅ | ✅ | ✅ | 72 | 42s |
| deepgram | nova-3 | 235 | 1 | ✅ | ✅ | ✅ | 23 | 87.5s |
| assemblyai-35pro | universal-3-5-pro | 1187 | 2 | ✅ | ✅ | ✅ | 86 | 41.6s |
| voxtral | mistralai/voxtral-mini-transcribe | 575 | — | ❌ | ❌ | ❌ text only | 1 | 34.9s |
| whisper-diarization | thomasmol/whisper-diarization | 1312 | 2 | ✅ | ✅ | ✅ | 235 | 73.5s |
| gpt-4o | openai/gpt-4o-transcribe | 1083 | — | ❌ | ❌ | ❌ text only | 1 | 147s |
| assemblyai | universal | 1190 | 2 | ✅ | ✅ | ✅ | 76 | 99.9s |
| whisperx | victor-upmeet/whisperx | 968 | 2 | ❌ | ✅ | ✅ | 22 | 69.7s |
| gemini | google/gemini-3.5-flash | 1190 | 2 | ❌ | ✅ | ✅ | 117 | 68.4s |
| deepgram-nova3 | nova-3 | 235 | 1 | ✅ | ✅ | ✅ | 23 | 49.3s |
| mai | microsoft/mai-transcribe-1.5 | 654 | — | ❌ | ❌ | ❌ text only | 1 | 43.9s |

## Readable sample (first 90s, speaker-tagged)

### whisperx (existing)

- `0:00` Are you ready?
- `0:01` I'm ready.
- `0:01` Why are you being asked?
- `0:02` Do you know?
- `0:04` Well, I don't have to answer, but I hope you have a funny story.
- `0:07` What's something crazy that happened to you in a public transport?
- `0:10` Something memorable or funny.
- `0:12` I don't know.
- `0:15` I got on the train yesterday and I saw for the second time someone wearing just a pair of boxers in London.
- `0:21` Just a pair of boxers?
- `0:22` Yep, he got on a Brickster.
- `0:23` Like underwear boxers?
- `0:24` Yep, just pants.
- `0:25` No, I need to go to London for the crazy things.
- `0:28` I was like, how is this the second time I've seen this man?
- `0:31` I can't think of it.
- `0:32` There must have been something.
- `0:34` Oh, I'm sorry.
- `0:36` I feel like we've disappointed.
- `0:38` No, no, no.
- `0:39` Wait, wait, wait.
- `0:40` I have a few more.
- `0:40` Yeah, I don't know.
- `0:42` I don't think.
- `0:42` I think off the top of my head, that would be the fact.
- `0:45` Oh, actually, last week in London, I saw someone eating a bag of eggs.
- `0:48` Boiled eggs.
- `0:49` It was just scoffing away.
- `0:51` And it was all over his hands.
- `0:53` I can imagine the smell.
- `0:54` It was awful.
- `0:55` Everyone on the bus was like...
- `0:59` Yeah, sorry.
- `1:01` Okay, next question.
- `1:02` What makes a guy creepy?
- `1:04` Creepy?
- `1:05` Yeah, it's something that comes out around as an adjective, right?
- `1:11` But it can encapsulate so many things.
- `1:15` Like if you can think of the moment where you thought, hey, can you see him?
- `1:19` He's creepy.
- `1:21` I think weird looks.
- `1:23` We'd say he's creepy.
- `1:24` I can't fucking think, but the list is endless.
- `1:27` Yeah.
- `1:27` Probably maybe when they look at you and they're with their partner.

### assemblyai-3pro

- `0:00` **[SA]** Are you ready?
- `0:01` **[SB]** I'm ready. What were you thinking?
- `0:04` **[SA]** Well, you don't have to answer, but I hope you have a funny story. What's something crazy that's happened to you in a public transport? Something memorable or funny.
- `0:14` **[SB]** I don't know. I got on the train yesterday and I saw for the second time someone wearing chocolate pair of boxers in London.
- `0:20` **[SA]** Just a pair of boxers?
- `0:22` **[SB]** Yep, cotton over it.
- `0:23` **[SA]** Like underwear boxers?
- `0:24` **[SB]** Yeah, chocolate boxers.
- `0:25` **[SA]** No, I need to go to London for a crazy thing.
- `0:28` **[SB]** I was like, how's this the second time I've seen this person? I can't think of one. It must have been something— Oh, I'm sorry. I feel like we've disappointed.
- `0:38` **[SA]** No, no, no, wait, wait, wait. I have a few more.
- `0:40` **[SB]** Yeah, I don't know. I can't think. I think off the top of my head, that would be the— Oh, actually, last week in London, I saw someone eating a bag of eggs, boiled eggs. She just squonked them away. It was all over the ground.
- `0:53` **[SA]** I can imagine the smell.
- `0:54` **[SB]** It was horrible. Everyone at the bus stop was like, "Oh, I'm sorry." Sorry.
- `1:01` **[SA]** Okay, next question. What makes a guy creepy? Creepy. Yeah, it's something that comes out around as an adjective, right? It can encapsulate so many things. Like, if you can think of the moment where you thought, hey, can you see him?
- `1:20` **[SB]** Weirdness. No, weirdness. Or you're saying it's creepy. I can't think of the list of evidence. Probably maybe when they look at their partner, I don't know. Or like an old man, maybe like, or like something that's on the You're not down with age?

### deepgram

- `0:00` **[S0]** Are you ready? I'm ready. Or are you going off? After you don't, going off. Well, you don't have to answer, but I hope you have a funny story. What's something crazy that's happened to me in a public place?
- `0:10` **[S0]** Something memorable or
- `0:12` **[S0]** funny.
- `1:01` **[S0]** Next question. What makes a guy creepy?
- `1:04` **[S0]** Creepy?
- `1:05` **[S0]** Yeah. It's something that comes
- `1:07` **[S0]** out around as a
- `1:10` **[S0]** agitic. Right? It can encapsulate so many things.
- `1:15` **[S0]** Like, if you can think of the moment where it

### assemblyai-35pro

- `0:00` **[SA]** Are you ready?
- `0:01` **[SB]** I'm ready. What were you thinking?
- `0:04` **[SA]** Well, you don't have to answer, but I hope you have a funny story. What's something crazy that's happened to you in a public transport? Something memorable or funny.
- `0:14` **[SB]** I don't know. I got on the train yesterday and I saw for the second time someone wearing just a pair of boxers in London.
- `0:20` **[SA]** Just a pair of boxers? Yep.
- `0:22` **[SB]** He's got no briefs.
- `0:23` **[SA]** Like underwear boxers?
- `0:24` **[SB]** Yeah, just that.
- `0:25` **[SA]** No, I need to go to London for a crazy thing.
- `0:28` **[SB]** I was like, how's this the second time I've seen this? I can't think of it. It must have been something. Oh, sorry. I feel like we've disappointed. Sorry, genuinely.
- `0:38` **[SA]** Wait, wait, wait. I have a few more.
- `0:40` **[SB]** Yeah, I don't know. I can't think. I think off the top of my head that would be the— oh, actually last week in London I saw someone eating a bag of eggs. Boiled eggs. It's just squelching away.
- `0:52` **[SA]** I can imagine the smell.
- `0:54` **[SB]** Everyone at the bottom was like— oh, sorry. Sorry. Okay, next question.
- `1:01` **[SA]** What makes a guy creepy? Creepy. Yeah, it's something that comes out around as an adjective, right? You can encapsulate so many things. Like, if you can think of the moment where you thought, hey, can you see him?
- `1:20` **[SB]** Weirdness. No weirdness. Are you saying he's creepy? What fucking thing would they list as weirdness? Probably maybe when they look at their partner. I don't know. Or like an old man, maybe. Or like someone that's older than them. If you're not down with age.

### voxtral

- `0:00` Are you ready? I'm ready. What were you going to ask? Do you know? Well, you don't have to answer, but I hope you have a funny story. What's something crazy that happened to you in your public life? Something memorable or funny. I don't know. I got on the train yesterday and I saw for the second time someone wearing something like underwear. Like underwear box. Yeah, show them what that is. No, I need to go to London for a train ticket. I was like, how is this the second time? I don't know what train it was, it must have been a subway.I can imagine this now. Everyone on the podcast. A couple of lives. Oh, I'm sorry. I'm sorry. Other than that, I have to do this. Okay, next question. What makes a guy creepy? Creepy? Yeah, it's something that comes out around as an adjective, right? It can encapsulate so many things.We can think of the moment where we're quite patient.Yeah, so how are we going to feel in a 47? Good luck. I'll be like, those two British girls fight this blue boy.I never thought or heard about it. Okay, we'll tell everyone in the department. Don't need that. It's just a weapon. No, no, okay. Have you lived here or been here longer? No, I just got here last night. Really? I would love to ask so much, what are the cultural differences? But I mean, that would be part of the actual history.I heard so many things, so I'm like, I need to go and see for myself.I thought about asking them, oh, there's this guy going around. I think that's going to be free. Oh, what's your dream? Oh, yeah, what's your dream? And then another one is asking about the business. All of the R's are not, I think. Interesting. Who asked about the European thing I was talking about? But I heard it somewhere. We had it on the list. I heard it. Okay.I thought about it a lot because there's a lot of pressure. When you're young, I think that you have this thing. The reality is that no one fucking cares about it. They don't even notice. And I think... It's telling it's hard because I wish I could frame more to discover your soul and stop caring what people say even though we've had so much time. And it's so much more than just what I've actually done. It doesn't sound so good. She's doing this as a part of me. It's kind of like a... It's like polishing the edge that maybe would scare me to be out in the public. But also, like, yeah, it's a genius. It's a genius. And also, I think what I've done now, something that I'm going to do, I'm going to start journaling. How did you say that? Journaling? Yeah. I think the biggest thing that I like, also amongst my male friends and stuff, which I value is the emotional maturity. That's something that guys, it's very like a different topic. It's like a lot about how I can grow bigger bikes that look better and stuff. You know, for like maybe driving a car, make money. A lot of things are cool and why not? But where does that come from? And what is your driving?I hate writing, I hate reading, but I can't stop.I was like 20 minutes.Any more questions?

### whisper-diarization

- `0:00` **[SSPEAKER_01]** Are you ready?
- `0:01` **[SSPEAKER_01]** I'm ready.
- `0:01` **[SSPEAKER_00]** What are you going on?
- `0:02` **[SSPEAKER_00]** Oh, do you know?
- `0:03` **[SSPEAKER_01]** Well, you don't have to answer, but I hope you have a funny story.
- `0:07` **[SSPEAKER_01]** What's something crazy that happens to you in a public present?
- `0:10` **[SSPEAKER_01]** Something memorable?
- `0:11` **[SSPEAKER_00]** Or funny?
- `0:14` **[SSPEAKER_00]** I don't know.
- `0:15` **[SSPEAKER_00]** I got on the train yesterday and I saw the second time someone wearing chocolate coat in London.
- `0:20` **[SSPEAKER_01]** Just a pair of boxes?
- `0:21` **[SSPEAKER_00]** Yep.
- `0:22` **[SSPEAKER_00]** Like underwear boxes.
- `0:23` **[SSPEAKER_00]** Like underwear boxes.
- `0:24` **[SSPEAKER_00]** Yeah, chocolate hats.
- `0:25` **[SSPEAKER_01]** No.
- `0:26` **[SSPEAKER_01]** I need to go to London for the crazy things.
- `0:27` **[SSPEAKER_00]** I was like, how is this the second time?
- `0:31` **[SSPEAKER_00]** I can't think so.
- `0:32` **[SSPEAKER_00]** It must have been the second time.
- `0:35` **[SSPEAKER_00]** Oh, I'm sorry.
- `0:36` **[SSPEAKER_00]** I thought we'd disappointed.
- `0:37` **[SSPEAKER_00]** Because I'm trying to be more late.
- `0:39` **[SSPEAKER_01]** I don't know.
- `0:39` **[SSPEAKER_01]** Wait, wait, wait.
- `0:39` **[SSPEAKER_01]** I have a few more.
- `0:41` **[SSPEAKER_00]** Yeah, I don't know.
- `0:41` **[SSPEAKER_00]** I can't think.
- `0:42` **[SSPEAKER_00]** I think off the top of my head that would be the fucking like that.
- `0:44` **[SSPEAKER_00]** Oh, actually last week in London I saw someone eating a bag of eggs.
- `0:48` **[SSPEAKER_00]** Boiled eggs.
- `0:49` **[SSPEAKER_00]** It's just scoffing away.
- `0:51` **[SSPEAKER_00]** It was over again.
- `0:53` **[SSPEAKER_01]** I can imagine the smell.
- `0:54` **[SSPEAKER_01]** It was a couple hours.
- `0:57` **[SSPEAKER_00]** Oh, I'm sorry.
- `0:59` **[SSPEAKER_00]** I'm sorry.
- `1:00` **[SSPEAKER_00]** I'm sorry.
- `1:00` **[SSPEAKER_00]** Other than that.
- `1:00` **[SSPEAKER_01]** Okay.
- `1:01` **[SSPEAKER_01]** Okay, next question.
- `1:02` **[SSPEAKER_01]** What makes a guy creepy?
- `1:04` **[SSPEAKER_00]** Creepy?
- `1:05` **[SSPEAKER_01]** Yeah.
- `1:05` **[SSPEAKER_01]** It's something that comes out around as an adjective, right?
- `1:11` **[SSPEAKER_01]** You can encapsulate so many things.
- `1:15` **[SSPEAKER_01]** Like if you can think of the moment where you thought, hey, can you see him?
- `1:19` **[SSPEAKER_01]** I can think of the moment where you thought, yeah?
- `1:20` **[SUNKNOWN]** Weird though.
- `1:20` **[SSPEAKER_00]** Weird though.
- `1:21` **[SSPEAKER_00]** Weird though.
- `1:22` **[SSPEAKER_00]** Weird though.
- `1:22` **[SSPEAKER_00]** Weird though.
- `1:23` **[SSPEAKER_01]** Weird though.
- `1:23` **[SSPEAKER_01]** Weird though.
- `1:23` **[SSPEAKER_01]** All you can say is creepy.
- `1:24` **[SSPEAKER_00]** What fucking thing is that list is evidence.
- `1:27` **[SSPEAKER_00]** How many things that they listen to themselves with their partner?

### gpt-4o

- `0:00` Are you ready? I'm ready. Well, I don't have to answer, but I hope you have a funny story. What's something crazy that's happened to you in your public life? Something memorable or funny? I don't know. I got on the train yesterday and I saw for the second time someone wearing a pair of boxers. In London. Just a pair of boxers? Yeah. Like underwear boxers? Yeah. No, I need to go to London for a crazy thing. I was like, how is this the second time I've seen this? I was not thinking about it. It must have been something. I'm sorry, I felt disappointed. Because I'm genuinely bored. Wait, wait, wait. I have a few more. I don't know. I can't think. I think off the top of my head that would be the highlight. Oh, actually last week in London I saw someone eating a bag of eggs. Boiled eggs. Just fucking away. I can imagine the smell. Everyone in the boxers. Oh, I'm sorry. I'm sorry. Other than that, I haven't seen anything. Okay, next question. What makes a guy creepy? Creepy? Yeah. It's something that comes out around as an adjective, right? It can encapsulate so many things. If you can think of the moment where you thought, hey, can you see this? Weirdness. No. What are you saying? Creepy. What fucking thing is on the list? From the things that they look at you and they're with their partner. I don't know. Or like an old man. Or like we've talked about this old man. Our dad's age. Giant age difference. Yeah, maybe. Old men. Old men are creepy. You just keep getting old now. How old are you? What do you think? I think you're younger. Could be. Maybe like 27. Oh, I'm 27. Really? That's what I'm... Yeah, but you're getting old now. 27 is creepy. Yeah. So how are we going to feel when I'm 47? Good luck. I'll be like, those two British girls by this blue boy. Well, at least you remember us. Yeah. People do remember. Yeah. Okay. But wait, you said something interesting before. With the age. Yeah. Guys staring at the partner. Staring at your partner. Partner or buddy? Partner. For example, you were my girlfriend. Yeah. And I'm staring at that. Yeah. So you would feel it's creepy. Yeah, I feel like you're disrespecting me. That way, okay. Yeah. I never thought or heard about it. Okay, well tell everyone in here. Don't do that. No, no, okay. Have you lived here or been here longer? No, this is my first time. Really? I would love to ask so much what are the cultural differences. But I mean, that would require to actually have some experience. But like, from the back, yeah. Like, all of Europe is very similar. Like, where are the frogs? Are there frogs? No. Yeah, everyone's really cool. Like, the fashion is very cool. This is cool. No one wears... Like, these shoes. I appreciate it. No one wears them. It's very cool. Like, I love that people just like, run on the streets. Have you been to London? People are really cool. I want to run on the streets. Yeah, that is cool. People in London don't do that. Have you been to London? No. I heard so many things, so I'm like, I need to go and see for myself. It is very funny. So you have a good time? I'm making coffee. Have a go at the make-up videos. You want to ask? Oh, you want to do a reverse? Yeah. Do you want us to interview you? I'm good. Oh, okay. But what would you ask? I'd ask... What is one thing you would tell your younger self? Funny thing is, I thought about asking that before. There's this guy going around. He's in a green car. On TikTok, going and asking, what's your dream? Oh, what's your dream? And then another one is asking about the business part. Which dream? Who of the R's not finding the car? Interesting. Who asked about the younger self? Me. But I heard it somewhere. We had it on the list. I heard it. Okay. I thought about it a lot, because there's a lot of pressure. When you're young, I think that we have this thing to do. The reality is that no one fucking cares. They don't even notice. And I think... Telling is hard, because I wish I could portray more to discover yourself and stop caring what people say, even though we've heard that so many times. And it's so much easier said than actually done. I think doing this is a part of me. What is it called? Polishing the edge that maybe would scare me to be out in the public. But also, yeah, it's kind of a border. It's taking a chance. But also, I think what I feel now is something that I want to start journaling about. How do you say that? Journaling? Yeah. I think the biggest thing that I lack amongst my male friends and stuff, which I value, is the emotional maturity. That's something that guys... It's like a lot about how I can grow a bigger bicep, look better, and stuff. Maybe drive a fancy car, make money. A lot of things are cool and why not, but where does it come from? And what is the driving force? And actually writing down to really dive deeper. I think that helps a lot. And I'm doing that right now. I hate writing, I hate reading, but I think how much it increases the insight with the need to grow. Because otherwise, we do some things and the years pass by. I don't want to turn that into a growth thing. But one day I will be old and I won't have options that I have right now. And I think this is such a valuable place. How do you say that? I've written a diary since I was about 13. So I pretend that I'm writing a diary. So I recommend you start. I know. I was like 20. I said to my friends one day, I just want to write my diary. So I was like, write everything down. Stop it a lot. Write everything down. Okay. Any more questions? When's the best wine bar? That's my question. When's the best wine bar? Thank you. Thank you guys.

### assemblyai

- `0:00` **[SA]** Are you ready?
- `0:01` **[SB]** I'm ready. What were you thinking?
- `0:04` **[SA]** Well, you don't have to answer, but I hope you have a funny story. What's something crazy that's happened to you in a public transport? Something memorable or funny.
- `0:14` **[SB]** I don't know. I got on the train yesterday and I saw for the second time someone wearing chocolate pair of boxers in London.
- `0:20` **[SA]** Just a pair of boxers?
- `0:22` **[SB]** Yep, cotton over it.
- `0:23` **[SA]** Like underwear boxers?
- `0:24` **[SB]** Yeah, chocolate boxers.
- `0:25` **[SA]** No, I need to go to London for crazy things.
- `0:28` **[SB]** I was like, how's this the second time I've seen this person? I can't think of one. It must have been something— Oh, I'm sorry. I feel like we've disappointed.
- `0:38` **[SA]** No, no, no, wait, wait, wait. I have a few more.
- `0:40` **[SB]** Yeah, I don't know. I can't think. I think off the top of my head, that would be the— Oh, actually, last week in London, I saw someone eating a bag of eggs, boiled eggs. It just squelched away. It spilled over as well.
- `0:53` **[SA]** I can imagine the smell.
- `0:54` **[SB]** It was horrible. Everyone at the bus stop was like— Oh, I'm sorry. Sorry. Other than that, I have no idea.
- `1:00` **[SA]** Okay, next question. What makes a guy creepy? Creepy. Yeah, it's something that comes out around as an adjective, right? It can encapsulate so many things. Like, if you can think of the moment where you thought, hey, can you see him?
- `1:20` **[SB]** Weirdness. No, weirdness. Or you're saying it's creepy. I can't think of the list of anything else. Probably maybe when they look at their partner, I don't know. Or like an old man, maybe like, or like something that's on the You're not down with age?

### whisperx

- `0:00` **[SSPEAKER_01]** Are you ready? I'm ready. Well, you don't have to answer, but I hope you have a funny story. What's something crazy that's happened to you in your public presence? Something memorable. Or funny.
- `0:14` **[SSPEAKER_00]** I don't know. I got on the train yesterday and I saw it for the second time, someone wearing chocolate-covered boxes in London. Chocolate-covered boxes? Yep. Like underwear boxes? Yeah, chocolate-covered boxes. No. I need to go to London for a crazy thing. I was like, how is this the second time I've seen this? I can't think of it. It must have been the second time.
- `0:35` **[SSPEAKER_00]** Oh, I'm sorry, I feel like we've disappointed. There's over 20 people. Wait, wait, wait, I haven't heard more. Yeah, I don't know. I can't think. I think off the top of my head, that would be something like that. Oh, actually, last week in London.
- `0:46` **[SSPEAKER_00]** I can imagine the smell. A couple of hours. Okay, next question. What makes a guy creepy? Creepy? Yeah, something that comes out around as a...
- `1:09` **[SSPEAKER_00]** adjective, right? You can encapsulate so many things. Like, you can think of the moment where it's like, hey, can you see him? Weirdo. Weirdo. Weirdo. Weirdo. Weirdo. Weirdo. Weirdo.

### gemini

- `0:00` **[SA]** Are you ready? I'm ready. What were you going to say? Oh, you're done.
- `0:05` **[SA]** Well, you don't have to answer, but I hope you have a funny story. What's something crazy that's happened to you in a public place? Something memorable or funny.
- `0:15` **[SB]** Oh, I got on the train yesterday and I saw, for the second time, someone wearing boxer shorts.
- `0:24` **[SA]** Boxer shorts?
- `0:25` **[SB]** Yeah, like underwear boxers.
- `0:28` **[SA]** Like underwear boxers?
- `0:29` **[SB]** Yeah, just boxers.
- `0:30` **[SA]** No, I need to go to London for a trip.
- `0:33` **[SB]** I was like, how is this the second time I've seen this?
- `0:36` **[SA]** Oh, I thought you meant like it was the same person.
- `0:39` **[SB]** Oh, no, I swear I thought it was just a coincidence. It's like a trend in the UK.
- `0:44` **[SA]** Wait, wait, wait, I have a few more.
- `0:48` **[SB]** Yeah, I don't know. I can't think. I think off the top of my head that would be the like, oh, actually, last week in London I saw someone eating a bag of eggs, boiled eggs.
- `0:56` **[SB]** She was popping the eggs, like, all over her face.
- `0:59` **[SA]** I can imagine some of that, like, people are like...
- `1:02` **[SB]** Oh, sorry. Sorry.
- `1:05` **[SB]** Other than that, I haven't got anything.

### deepgram-nova3

- `0:00` **[S0]** Are you ready? I'm ready. Or are you going off? After you don't, going off. Well, you don't have to answer, but I hope you have a funny story. What's something crazy that's happened to me in a public place?
- `0:10` **[S0]** Something memorable or
- `0:12` **[S0]** funny.
- `1:01` **[S0]** Next question. What makes a guy creepy?
- `1:04` **[S0]** Creepy?
- `1:05` **[S0]** Yeah. It's something that comes
- `1:07` **[S0]** out around as a
- `1:10` **[S0]** agitic. Right? It can encapsulate so many things.
- `1:15` **[S0]** Like, if you can think of the moment where it

### mai

- `0:00` Are you ready? I'm ready. Well, you don't have to answer, but I hope you have a funny story. What's something crazy that happened to me? Something memorable or funny? I don't know. I got on the train yesterday, and I saw you the second time someone wearing something in London. Like underwear box. No, I need to go to London for a crazy place. I was like, "How does the stuff is going to be?" I'm sorry, I felt like we're disappointed. Wait, I have a few more. I don't know. I can't think of my head that would be the stuff like that. Actually, last week, I saw someone eating a bag of eggs, boiled eggs. I can imagine this now. A couple of hours. I'm sorry. Okay, next question. What makes a guy creepy? Something that comes out around as an adjective, right? It can encapsulate so many things. You can think of the moment we record. I'm the old man. What are things? Twenty-seven. So how are we going to feel in a 47? Good luck. I'll be like, those two British girls by this blue boy. Well, I least your question was. If people do remember, you said something interesting before, with the eight, some guys there into the partner. Pardon everybody. For example, you were my doorsman and I'm staring at there. So you would feel it's creepy. That way, okay. I never thought or heard about it. Okay, tell everyone in here. Don't need that. No, okay. Have you lived here or been here longer? Really? I would love to ask so much what are the cultural differences, but I mean that was required to actually have some experience. I appreciate it. I love that people are really cool. I love that. I heard so many things, so I'm like, I need to go and see for myself. I'm good, but what would you ask? I thought about asking about the call. There's this guy going around, maybe some in the green card, on TikTok, he's going and asking, what's the green? And then another one is asking about the business questions. I think it's color. Interesting, who asked about the thing I would tell you about myself? What I heard is somewhere. We had it on the list though. I thought about it a lot because there's a lot of pressure. When you're young, I think that we have this. The reality is that no one ******* thinks about us. They don't even notice. And I think... It's hard, because I rechecked it for training. It's okay. I haven't done this for like four months, so it's rusty as rusty as ways. If it doesn't sound so good, it's a weather problem, it's tracking hard. But also, I think what I've told now, I think the biggest thing that I like. also amongst my male friends and stuff, which I value is the emotional maturity, that's something that guides with a very like a distant topic. It's like a lot about like how I can grow bigger bikes that look better and stuff. I think, you know, for like me to drive a test and how I make money, a lot of things are cool and why not, but where does it come from and what is the driving force and actually writing down to really dive deep, I think that And I'm doing that right now. I hate writing, I hate reading, but I think it's a company to read. I'm in size and growth, because otherwise we do some things in the years best by. But one day I will be old, and I won't have motions that I have right now. And I think this is such a value. I know. I was like to my friend. Any more questions? Where's the best one more? Where's the best one more? Thank you guys.


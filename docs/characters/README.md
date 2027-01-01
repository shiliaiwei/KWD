# KWD road safety cast

The eight children take turns asking questions and teaching one another. Two traffic officers, a teacher and two parents lead the adult lessons. The puppy and kitten react quietly while the sign stays in view.

![Eight children in the top row. Below them are two parents, a teacher, a puppy, a kitten and two traffic officers.](kwd-character-lineup.png)

## Lineup from left to right

| Top row | How to recognize each child |
| --- | --- |
| Sovanroza | High ponytail, teal and violet windbreaker, white sneakers |
| Runamara | Wavy hair, blue sports jacket, headphones around his neck |
| Danai | Coral T-shirt, cargo shorts, neon-accented sneakers |
| Kanika | Round glasses, pastel hair clips, lavender hoodie |
| Many | Cream fleece, dinosaur pouch, checkered shoes |
| Student Sokha | White school shirt, navy shorts, red backpack |
| Malis | Twin braids with yellow ribbons, yellow T-shirt, denim overalls |
| Vichea | Rectangular glasses, green jacket, orange backpack |

| Bottom row | Role and appearance |
| --- | --- |
| Father Makara | Father in a charcoal polo with a crossbody bag |
| Mother Bopha | Mother in a sage blazer and cream trousers |
| Kru Linda | Teacher with glasses, a mustard shirt dress and a tablet |
| Koko | Tan puppy with a white chest, floppy ears and a teal collar |
| Mimi | Ginger-and-white kitten with white paws and a red collar |
| Officer Pou Pithu | Traffic officer with a close haircut and reflective navy uniform |
| Officer Sreypov | Traffic officer with a low bun, peaked cap and reflective navy uniform |

## Find a scene

Search [KWD-Instructor-Scenes.txt](KWD-Instructor-Scenes.txt) by sign code. The guide contains a timed example for each of the 24 settings, character descriptions and all 247 standalone prompts. Try these scenes first.

| Sign code | Scene |
| --- | --- |
| PW03-R3-01 | Sovanroza leads the living room lesson with Runamara, Student Sokha, Koko and Mimi. |
| PW03-O1-05 | Officer Sreypov explains motorcycle signals to Kanika, Many and Malis while Koko watches. |
| PW03-O1-04 | Officer Pou Pithu explains three signals to Runamara, Student Sokha and Malis. Mimi watches the pointing hand. |

## Update the cast

Edit [road-signs.json](../../data/road-signs.json). Each scene carries its own full character descriptions so a copied prompt works on its own.

- `cast.instructor` is the adult instructor or `null` for a child-led scene. One of the two traffic officers leads every traffic police signal lesson.
- `cast.child` holds the lead child. List the other children once each in `cast.supporting_children`.
- `cast.animals` lists silent companions. Describe their reactions in the action field. Keep them away from traffic and clear of the sign.
- Match each speaker and spoken line in `synchronized_dialogue_script.lines` to the people and dialogue in `master_video_prompt`. Use the same character description in every appearance. Keep image URLs out of both the prompt and the JSON.

After updating the records, refresh the trimmed JSON SHA-256 in [source.json](../../data/source.json) and keep the original import digest intact. Run these commands from the project root to regenerate the guide and check the result.

```sh
node scripts/export-scenes.mjs
node scripts/export-scenes.mjs --check
npm run check:data
npm run typecheck
npm run build
```

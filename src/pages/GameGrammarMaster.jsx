import React, { useState, useEffect } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import StudentBackButton from '@/components/student/StudentBackButton';

const allQuestions = [
  // SMP Level - basic grammar (100 soal)
  { question: 'Pilih kalimat yang benar secara tata bahasa:', options: ['She go to school every day', 'She goes to school every day', 'She going to school every day', 'She gone to school every day'], correct: 1, explanation: 'Subjek "She" (orang ketiga tunggal) memerlukan bentuk kata kerja "goes".', level: 'SMP' },
  { question: 'Pilih bentuk past tense yang benar dari "go":', options: ['go', 'goes', 'went', 'going'], correct: 2, explanation: 'Past tense dari "go" adalah "went".', level: 'SMP' },
  { question: 'Mana yang merupakan noun?', options: ['Run', 'Beautiful', 'Quickly', 'Book'], correct: 3, explanation: '"Book" adalah noun (kata benda).', level: 'SMP' },
  { question: 'Kalimat mana yang menggunakan present continuous?', options: ['I eat rice', 'I have eaten rice', 'I am eating rice', 'I will eat rice'], correct: 2, explanation: 'Present continuous menggunakan "am/is/are + verb-ing".', level: 'SMP' },
  { question: 'Kata mana yang merupakan adverb?', options: ['Happy', 'Quickly', 'Beautiful', 'Strong'], correct: 1, explanation: '"Quickly" adalah adverb.', level: 'SMP' },
  { question: 'Plural form dari "child" adalah?', options: ['Childs', 'Children', 'Childrens', "Childs'"], correct: 1, explanation: 'Plural form dari "child" adalah "children" (bentuk tidak beraturan).', level: 'SMP' },
  { question: 'Mana yang merupakan question word?', options: ['What', 'Because', 'Beautiful', 'Quickly'], correct: 0, explanation: '"What" adalah question word (kata tanya).', level: 'SMP' },
  { question: 'Mana yang merupakan uncountable noun?', options: ['Cat', 'Book', 'Water', 'Chair'], correct: 2, explanation: '"Water" adalah uncountable noun.', level: 'SMP' },
  { question: 'Apa verb dari "beauty"?', options: ['Beautify', 'Beautiful', 'Beauty', 'Beautifully'], correct: 0, explanation: '"Beautify" adalah bentuk verb dari noun "beauty".', level: 'SMP' },
  { question: 'Kalimat mana yang tidak mengandung grammar error?', options: ['He go to school', 'She have a book', 'They is playing', 'She plays tennis'], correct: 3, explanation: '"She plays tennis" adalah kalimat yang benar.', level: 'SMP' },
  { question: 'Mana yang merupakan comparative adjective?', options: ['Beautiful', 'More beautiful', 'Most beautiful', 'Beautify'], correct: 1, explanation: '"More beautiful" adalah bentuk comparative.', level: 'SMP' },
  { question: 'Mana yang merupakan definite article?', options: ['a', 'an', 'the', 'is'], correct: 2, explanation: '"the" adalah definite article.', level: 'SMP' },
  { question: 'Bentuk present tense dari "They" + "be" adalah?', options: ['is', 'am', 'are', 'was'], correct: 2, explanation: 'Kata ganti "They" menggunakan "are".', level: 'SMP' },
  { question: 'Kalimat future tense yang benar adalah?', options: ['She will goes', 'She will go', 'She will going', 'She will gone'], correct: 1, explanation: 'Setelah "will" digunakan bentuk dasar kata kerja.', level: 'SMP' },
  { question: 'Plural dari "mouse" adalah?', options: ['Mouses', 'Mousies', 'Mice', 'Mouse'], correct: 2, explanation: 'Plural tidak beraturan dari "mouse" adalah "mice".', level: 'SMP' },
  { question: 'Mana yang merupakan adjective?', options: ['Run', 'Slowly', 'Beautiful', 'Jump'], correct: 2, explanation: '"Beautiful" adalah adjective (kata sifat).', level: 'SMP' },
  { question: 'Pilih pronoun yang tepat: "___ is my friend."', options: ['Him', 'He', 'His', 'Her'], correct: 1, explanation: '"He" adalah subjek pronoun yang tepat.', level: 'SMP' },
  { question: 'Mana kalimat negative yang benar?', options: ['She not go', 'She does not go', 'She do not goes', 'She is not goes'], correct: 1, explanation: '"does not" digunakan untuk orang ketiga tunggal.', level: 'SMP' },
  { question: 'Mana preposition yang tepat: "The book is ___ the table"?', options: ['in', 'at', 'on', 'over'], correct: 2, explanation: '"on" digunakan untuk menunjukkan posisi di atas permukaan.', level: 'SMP' },
  { question: 'Kata kerja "to be" untuk "I" adalah?', options: ['is', 'are', 'am', 'be'], correct: 2, explanation: 'Kata kerja "to be" untuk "I" adalah "am".', level: 'SMP' },
  { question: 'Kalimat interrogatif yang benar adalah?', options: ['Does she likes coffee?', 'Does she like coffee?', 'Do she like coffee?', 'Is she like coffee?'], correct: 1, explanation: '"Does she like" adalah bentuk interrogatif yang benar.', level: 'SMP' },
  { question: 'Mana conjunction yang benar?', options: ['I like tea but not coffee', 'I like tea however not coffee', 'I like tea yet not coffee', 'I like tea although not coffee'], correct: 0, explanation: '"but" adalah conjunction yang tepat untuk kontras sederhana.', level: 'SMP' },
  { question: 'Past tense dari "eat" adalah?', options: ['eated', 'ate', 'eaten', 'eats'], correct: 1, explanation: 'Past tense dari "eat" adalah "ate".', level: 'SMP' },
  { question: 'Mana yang bukan countable noun?', options: ['Apple', 'Car', 'Money', 'Chair'], correct: 2, explanation: '"Money" adalah uncountable noun.', level: 'SMP' },
  { question: 'Bentuk possessive dari "the dog" adalah?', options: ["The dog's", 'The dogs', 'The dogs of', 'Dogs'], correct: 0, explanation: 'Possessive dibentuk dengan apostrophe + s.', level: 'SMP' },
  { question: 'Pilih kalimat simple present yang benar:', options: ['He play football', 'He playing football', 'He plays football', 'He played football'], correct: 2, explanation: 'Orang ketiga tunggal menggunakan kata kerja + s.', level: 'SMP' },
  { question: 'Mana yang merupakan linking verb?', options: ['Run', 'Seems', 'Jump', 'Eat'], correct: 1, explanation: '"Seems" adalah linking verb.', level: 'SMP' },
  { question: 'Antonim dari "happy" adalah?', options: ['Joyful', 'Glad', 'Sad', 'Pleased'], correct: 2, explanation: '"Sad" adalah antonim dari "happy".', level: 'SMP' },
  { question: 'Mana kalimat dengan object yang benar?', options: ['She give him a book', 'She gives him a book', 'She give him a books', 'She gives him books a'], correct: 1, explanation: '"She gives him a book" adalah kalimat yang benar.', level: 'SMP' },
  { question: 'Kata "beautiful" termasuk part of speech apa?', options: ['Noun', 'Verb', 'Adjective', 'Adverb'], correct: 2, explanation: '"Beautiful" adalah adjective (kata sifat).', level: 'SMP' },
  { question: 'Pilih artikel yang tepat: "___ umbrella"', options: ['a', 'an', 'the', 'some'], correct: 1, explanation: '"an" digunakan sebelum kata yang dimulai dengan huruf vokal.', level: 'SMP' },
  { question: 'Mana kalimat past continuous yang benar?', options: ['I was study', 'I were studying', 'I was studying', 'I am studying'], correct: 2, explanation: 'Past continuous: was/were + verb-ing.', level: 'SMP' },
  { question: 'Plural dari "tooth" adalah?', options: ['Tooths', 'Teeth', 'Toothes', 'Teeths'], correct: 1, explanation: 'Plural tidak beraturan dari "tooth" adalah "teeth".', level: 'SMP' },
  { question: 'Mana yang merupakan modal verb?', options: ['Run', 'Beautiful', 'Can', 'Book'], correct: 2, explanation: '"Can" adalah modal verb.', level: 'SMP' },
  { question: 'Kalimat tanya dengan "to have" yang benar?', options: ['Has she a car?', 'Does she have a car?', 'Is she have a car?', 'Have she a car?'], correct: 1, explanation: 'Kalimat tanya dengan "have" menggunakan do/does.', level: 'SMP' },
  { question: 'Bentuk -ing dari "lie" (berbohong) adalah?', options: ['lieing', 'lyeing', 'lying', 'lied'], correct: 2, explanation: 'Bentuk -ing dari "lie" adalah "lying".', level: 'SMP' },
  { question: 'Pilih pronoun yang tepat: "The book belongs to ___"', options: ['she', 'her', 'hers', 'herself'], correct: 1, explanation: '"her" digunakan setelah preposition sebagai object pronoun.', level: 'SMP' },
  { question: 'Kalimat mana yang menggunakan simple past correctly?', options: ['Yesterday I go to school', 'Yesterday I goes to school', 'Yesterday I went to school', 'Yesterday I going to school'], correct: 2, explanation: '"went" adalah bentuk past tense dari "go".', level: 'SMP' },
  { question: 'Superlative dari "good" adalah?', options: ['Gooder', 'More good', 'Best', 'Better'], correct: 2, explanation: 'Superlative tidak beraturan dari "good" adalah "best".', level: 'SMP' },
  { question: 'Mana kalimat dengan adverb of frequency?', options: ['She runs fast', 'She always runs', 'She runs to school', 'She runs happily'], correct: 1, explanation: '"always" adalah adverb of frequency.', level: 'SMP' },
  { question: 'Comparative dari "far" adalah?', options: ['Farer', 'More far', 'Farther', 'Furthest'], correct: 2, explanation: 'Comparative dari "far" adalah "farther" atau "further".', level: 'SMP' },
  { question: 'Kalimat negative simple present yang benar?', options: ['I not like coffee', 'I don\'t like coffee', 'I doesn\'t like coffee', 'I am not like coffee'], correct: 1, explanation: '"don\'t" digunakan dengan subjek I/you/we/they.', level: 'SMP' },
  { question: 'Mana yang merupakan relative pronoun?', options: ['Because', 'Although', 'Which', 'Unless'], correct: 2, explanation: '"Which" adalah relative pronoun.', level: 'SMP' },
  { question: 'Bentuk past participle dari "write" adalah?', options: ['wrote', 'writed', 'written', 'writing'], correct: 2, explanation: 'Past participle dari "write" adalah "written".', level: 'SMP' },
  { question: 'Mana kalimat dengan subject-verb agreement yang benar?', options: ['The boys runs fast', 'The boys run fast', 'The boy run fast', 'The boys is running fast'], correct: 1, explanation: 'Plural subject menggunakan plural verb.', level: 'SMP' },
  { question: 'Pilih preposition waktu yang tepat: "___ Monday"', options: ['in', 'at', 'on', 'for'], correct: 2, explanation: '"on" digunakan untuk hari tertentu.', level: 'SMP' },
  { question: 'Kalimat mana menggunakan past tense correctly?', options: ['She buyed a new dress', 'She buys a new dress', 'She bought a new dress', 'She buy a new dress'], correct: 2, explanation: '"bought" adalah past tense dari "buy".', level: 'SMP' },
  { question: 'Mana yang bukan irregular verb?', options: ['go-went-gone', 'eat-ate-eaten', 'walk-walked-walked', 'see-saw-seen'], correct: 2, explanation: '"walk" adalah regular verb (walk-walked-walked).', level: 'SMP' },
  { question: 'Kalimat present perfect yang benar?', options: ['She has go to Paris', 'She have gone to Paris', 'She has gone to Paris', 'She have go to Paris'], correct: 2, explanation: 'Present perfect: has/have + past participle.', level: 'SMP' },
  { question: 'Plural dari "person" adalah?', options: ['Persons', 'People', 'Peoples', 'Person'], correct: 1, explanation: 'Plural dari "person" biasanya "people".', level: 'SMP' },
  { question: 'Mana yang merupakan preposition of place?', options: ['Yesterday', 'Quickly', 'Under', 'Very'], correct: 2, explanation: '"Under" adalah preposition of place.', level: 'SMP' },
  { question: 'Pilih kalimat dengan object pronoun yang benar:', options: ['She called I', 'She called me', 'She called my', 'She called mine'], correct: 1, explanation: '"me" adalah object pronoun dari "I".', level: 'SMP' },
  { question: 'Kalimat future dengan "going to" yang benar?', options: ['She is going to studying', 'She going to study', 'She is going to study', 'She are going to study'], correct: 2, explanation: '"is going to + infinitive" adalah bentuk yang benar.', level: 'SMP' },
  { question: 'Mana kalimat dengan possessive adjective yang benar?', options: ['This is her book', 'This is she book', 'This is hers book', 'This is herself book'], correct: 0, explanation: '"her" adalah possessive adjective.', level: 'SMP' },
  { question: 'Bentuk noun dari "decide" adalah?', options: ['decisive', 'decisively', 'decision', 'decided'], correct: 2, explanation: '"decision" adalah bentuk noun dari "decide".', level: 'SMP' },
  { question: 'Mana kalimat dengan there is/are yang benar?', options: ['There is many books', 'There are many books', 'There are a book', 'There is many book'], correct: 1, explanation: '"There are" digunakan dengan noun plural.', level: 'SMP' },
  { question: 'Kata "run" diubah ke bentuk noun menjadi?', options: ['Runner', 'Running', 'Ran', 'Runnable'], correct: 0, explanation: '"runner" adalah bentuk noun dari "run".', level: 'SMP' },
  { question: 'Mana yang merupakan coordinating conjunction?', options: ['Although', 'Because', 'And', 'Unless'], correct: 2, explanation: '"And" adalah coordinating conjunction (FANBOYS).', level: 'SMP' },
  { question: 'Kalimat imperative yang benar?', options: ['You close the door', 'Please closes the door', 'Close the door', 'Closing the door'], correct: 2, explanation: 'Kalimat imperative menggunakan kata kerja dasar.', level: 'SMP' },
  { question: 'Mana yang menggunakan "much" dengan benar?', options: ['How much apples?', 'How much water?', 'How much books?', 'How much people?'], correct: 1, explanation: '"much" digunakan dengan uncountable noun.', level: 'SMP' },
  { question: 'Kalimat dengan "used to" yang benar?', options: ['She used to lived there', 'She used to live there', 'She use to live there', 'She using to live there'], correct: 1, explanation: '"used to + infinitive" menyatakan kebiasaan masa lalu.', level: 'SMP' },
  { question: 'Mana kalimat dengan reflexive pronoun yang benar?', options: ['She did it himself', 'She did it herself', 'She did it themselves', 'She did it myself'], correct: 1, explanation: '"herself" adalah reflexive pronoun dari "she".', level: 'SMP' },
  { question: 'Plural dari "leaf" adalah?', options: ['Leafs', 'Leaves', 'Leafes', 'Leafves'], correct: 1, explanation: 'Kata berakhiran -f/fe diubah menjadi -ves: leaf-leaves.', level: 'SMP' },
  { question: 'Mana kalimat dengan "some" yang tepat?', options: ['I want some water', 'I want some milk a', 'I want a some water', 'I want the some water'], correct: 0, explanation: '"some" digunakan dengan uncountable noun.', level: 'SMP' },
  { question: 'Past tense dari "teach" adalah?', options: ['teached', 'taught', 'teaching', 'teachted'], correct: 1, explanation: 'Past tense dari "teach" adalah "taught".', level: 'SMP' },
  { question: 'Mana yang merupakan subordinating conjunction?', options: ['And', 'But', 'Because', 'Or'], correct: 2, explanation: '"Because" adalah subordinating conjunction.', level: 'SMP' },
  { question: 'Kalimat dengan "many" yang benar?', options: ['How many water?', 'How many money?', 'How many students?', 'How many sugar?'], correct: 2, explanation: '"many" digunakan dengan countable noun plural.', level: 'SMP' },
  { question: 'Mana bentuk noun yang benar dari "happy"?', options: ['happily', 'happiness', 'happier', 'happiest'], correct: 1, explanation: '"happiness" adalah bentuk noun dari "happy".', level: 'SMP' },
  { question: 'Kalimat dengan past perfect yang benar?', options: ['She have eaten when he arrived', 'She had eaten when he arrived', 'She has eaten when he arrived', 'She eaten when he arrived'], correct: 1, explanation: 'Past perfect: had + past participle.', level: 'SMP' },
  { question: 'Mana kalimat dengan "a few" yang benar?', options: ['A few water', 'A few milk', 'A few students', 'A few sugar'], correct: 2, explanation: '"a few" digunakan dengan countable noun.', level: 'SMP' },
  { question: 'Bentuk adjective dari "beauty" adalah?', options: ['beautifully', 'beautify', 'beautiful', 'beautiness'], correct: 2, explanation: '"beautiful" adalah bentuk adjective dari "beauty".', level: 'SMP' },
  { question: 'Mana kalimat dengan object clause yang benar?', options: ['She said that she is happy', 'She said that she was happy', 'She said that she be happy', 'She says that she were happy'], correct: 1, explanation: 'Indirect speech menggunakan backshift tense.', level: 'SMP' },
  { question: 'Bentuk adverb dari "good" adalah?', options: ['goodly', 'goodness', 'well', 'better'], correct: 2, explanation: 'Adverb dari "good" adalah "well".', level: 'SMP' },
  { question: 'Pilih bentuk yang benar: "I ___ tired now."', options: ['is', 'are', 'am', 'be'], correct: 2, explanation: '"am" digunakan dengan subjek I.', level: 'SMP' },
  { question: 'Mana kalimat dengan conjunction "so" yang benar?', options: ['It was raining, so we stayed inside', 'It was raining, so but we stayed', 'It was raining so although we stayed', 'It was raining, so that we stayed inside'], correct: 0, explanation: '"so" menghubungkan sebab-akibat.', level: 'SMP' },
  { question: 'Past tense dari "begin" adalah?', options: ['beginned', 'began', 'begun', 'beginning'], correct: 1, explanation: 'Past tense dari "begin" adalah "began".', level: 'SMP' },
  { question: 'Mana kalimat dengan gerund yang benar?', options: ['She enjoys to swim', 'She enjoys swim', 'She enjoys swimming', 'She enjoys swam'], correct: 2, explanation: 'Setelah "enjoy" digunakan gerund (-ing).', level: 'SMP' },
  { question: 'Mana yang merupakan demonstrative pronoun?', options: ['He', 'This', 'Who', 'Which'], correct: 1, explanation: '"This" adalah demonstrative pronoun.', level: 'SMP' },
  { question: 'Bentuk plural dari "crisis" adalah?', options: ['crises', 'crisises', 'crisis', 'crisisies'], correct: 0, explanation: 'Plural dari "crisis" adalah "crises".', level: 'SMP' },
  { question: 'Mana kalimat passive voice simple present yang benar?', options: ['The book is read by her', 'The book reads by her', 'The book is reading by her', 'The book was read by her'], correct: 0, explanation: 'Passive simple present: is/are + past participle.', level: 'SMP' },
  { question: 'Pilih preposition yang benar: "She was born ___ 1995"', options: ['on', 'at', 'in', 'for'], correct: 2, explanation: '"in" digunakan untuk tahun.', level: 'SMP' },
  { question: 'Mana kalimat dengan infinitive yang benar?', options: ['She wants to going', 'She wants to go', 'She wants going', 'She want to go'], correct: 1, explanation: 'Setelah "want" digunakan to + infinitive.', level: 'SMP' },
  { question: 'Past tense dari "run" adalah?', options: ['runned', 'ran', 'runs', 'running'], correct: 1, explanation: 'Past tense dari "run" adalah "ran".', level: 'SMP' },
  { question: 'Mana yang merupakan contoh appositive?', options: ['She runs fast', 'My teacher, Mr. John, is kind', 'She is happy because she won', 'Although it rained, we went out'], correct: 1, explanation: 'Appositive adalah frasa noun yang menjelaskan noun lain.', level: 'SMP' },
  { question: 'Pilih bentuk yang benar: "Neither he nor she ___ right."', options: ['are', 'is', 'were', 'have been'], correct: 1, explanation: 'Dengan "neither...nor", verb mengikuti subjek terdekat (she = singular).', level: 'SMP' },
  { question: 'Mana kalimat dengan "although" yang benar?', options: ['Although it rained, we go out', 'Although it rained, we went out', 'Although but it rained, we went out', 'Although it raining, we went out'], correct: 1, explanation: '"Although" adalah subordinating conjunction.', level: 'SMP' },
  { question: 'Mana bentuk past participle dari "take"?', options: ['took', 'taked', 'taken', 'taking'], correct: 2, explanation: 'Past participle dari "take" adalah "taken".', level: 'SMP' },
  { question: 'Pilih kalimat dengan intensifier yang benar:', options: ['She is very beautiful', 'She is very beautifully', 'She is very beauty', 'She is very beautify'], correct: 0, explanation: '"very" sebagai intensifier diikuti adjective.', level: 'SMP' },
  { question: 'Mana yang merupakan contoh parallel structure?', options: ['She likes singing, to dance, and runs', 'She likes singing, dancing, and running', 'She likes to sing, dancing, and to run', 'She likes sing, dance, run'], correct: 1, explanation: 'Parallel structure menggunakan bentuk grammatis yang sama.', level: 'SMP' },
  { question: 'Kalimat mana yang menggunakan "unless" dengan benar?', options: ['Unless you study, you will fail', 'Unless you study, you will not fail', 'Unless you study, but you will fail', 'Unless or you study, you will fail'], correct: 0, explanation: '"unless" berarti "if not".', level: 'SMP' },
  { question: 'Mana yang merupakan action verb?', options: ['Seem', 'Appear', 'Jump', 'Become'], correct: 2, explanation: '"Jump" adalah action verb.', level: 'SMP' },
  { question: 'Past tense dari "choose" adalah?', options: ['choosed', 'chosen', 'chose', 'choosing'], correct: 2, explanation: 'Past tense dari "choose" adalah "chose".', level: 'SMP' },
  { question: 'Mana kalimat dengan "either...or" yang benar?', options: ['Either he or she are coming', 'Either he or she is coming', 'Either he or she were coming', 'Either he or she be coming'], correct: 1, explanation: 'Dengan "either...or", verb mengikuti subjek terdekat.', level: 'SMP' },

  // SMA Level - advanced grammar (100 soal)
  { question: 'Mana kalimat yang menggunakan present perfect tense?', options: ['I am eating lunch', 'I have eaten lunch', 'I eat lunch', 'I was eating lunch'], correct: 1, explanation: 'Present Perfect Tense menggunakan "have/has + past participle".', level: 'SMA' },
  { question: 'Kalimat mana yang menggunakan passive voice?', options: ['The chef cooked the meal', 'The meal was cooked by the chef', 'The meal cooked by the chef', 'The chef is cooking the meal'], correct: 1, explanation: 'Passive voice menggunakan "to be + past participle".', level: 'SMA' },
  { question: 'Perbaiki: "If I was you, I would go"', options: ['If I would be you, I go', 'If I were you, I would go', 'If I am you, I will go', 'If I was you, I go'], correct: 1, explanation: 'Conditional sentence tipe 2 menggunakan "were" bukan "was".', level: 'SMA' },
  { question: 'Kalimat mana yang menggunakan perfect tense?', options: ['I am playing', 'I play', 'I have played', 'I will play'], correct: 2, explanation: '"I have played" adalah bentuk present perfect tense.', level: 'SMA' },
  { question: 'Apa bentuk "can" di past tense?', options: ['Canned', 'Could', 'Can be', 'Cannot'], correct: 1, explanation: 'Past tense dari "can" adalah "could".', level: 'SMA' },
  { question: 'Superlative form dari "good" adalah?', options: ['Good', 'Better', 'Best', 'Goodest'], correct: 2, explanation: 'Superlative form dari "good" adalah "best".', level: 'SMA' },
  { question: 'Kalimat mana yang menggunakan will untuk masa depan?', options: ['I am going to study', 'I will study', 'I have studied', 'I study'], correct: 1, explanation: '"I will study" menggunakan "will" untuk masa depan.', level: 'SMA' },
  { question: 'Bentuk correct dari "do not"?', options: ['do not', "don't", 'doesnot', 'kedua 1 dan 2 benar'], correct: 3, explanation: 'Baik "do not" maupun "don\'t" adalah benar.', level: 'SMA' },
  { question: 'Mana kalimat yang menggunakan reported speech dengan benar?', options: ['He said that he is happy', 'He said that he was happy', 'He said that he were happy', 'He said that he be happy'], correct: 1, explanation: 'Dalam reported speech, tense di-backshift.', level: 'SMA' },
  { question: 'Pilih kalimat conditional type 3 yang benar:', options: ['If I studied, I will pass', 'If I had studied, I would have passed', 'If I study, I would pass', 'If I studied, I would passed'], correct: 1, explanation: 'Conditional type 3: If + past perfect, would have + past participle.', level: 'SMA' },
  { question: 'Mana kalimat dengan past perfect passive yang benar?', options: ['The letter had written by him', 'The letter had been written by him', 'The letter was been written by him', 'The letter has been written by him'], correct: 1, explanation: 'Past perfect passive: had been + past participle.', level: 'SMA' },
  { question: 'Kalimat mana yang menggunakan subjunctive mood?', options: ['I suggest that she goes', 'I suggest that she should go', 'I suggest that she go', 'I suggest that she is going'], correct: 2, explanation: 'Subjunctive menggunakan bentuk dasar tanpa -s.', level: 'SMA' },
  { question: 'Mana yang merupakan dangling modifier?', options: ['Running fast, he won the race', 'Running fast, the race was won by him', 'He ran fast to win the race', 'The race was won by running fast'], correct: 1, explanation: 'Dangling modifier adalah frasa yang tidak terhubung dengan subjek yang tepat.', level: 'SMA' },
  { question: 'Pilih kalimat dengan inversion yang benar:', options: ['Rarely I have seen such beauty', 'Rarely have I seen such beauty', 'Rarely I had seen such beauty', 'I rarely have seen such beauty'], correct: 1, explanation: 'Inversion digunakan setelah adverb negatif di awal kalimat.', level: 'SMA' },
  { question: 'Mana yang merupakan contoh ellipsis?', options: ['She likes coffee and tea', 'She likes coffee and she likes tea', 'She likes coffee and she does like tea', 'She likes coffee and she will like tea'], correct: 0, explanation: 'Ellipsis menghilangkan kata yang redundant.', level: 'SMA' },
  { question: 'Kalimat dengan cleft sentence yang benar?', options: ['It was him who won', 'It was him that wins', 'It is him who won', 'It were him who won'], correct: 0, explanation: 'Cleft sentence: It + to be + emphasized element + relative clause.', level: 'SMA' },
  { question: 'Mana yang benar: modal perfect?', options: ['She must has gone', 'She must have go', 'She must have gone', 'She must had gone'], correct: 2, explanation: 'Modal perfect: modal + have + past participle.', level: 'SMA' },
  { question: 'Pilih kalimat dengan wish yang tepat:', options: ['I wish I have more time', 'I wish I had more time', 'I wish I will have more time', 'I wish I am having more time'], correct: 1, explanation: '"wish" + past tense untuk situasi tidak nyata sekarang.', level: 'SMA' },
  { question: 'Mana kalimat dengan future perfect yang benar?', options: ['By tomorrow, she will finish', 'By tomorrow, she will have finished', 'By tomorrow, she has finished', 'By tomorrow, she would finish'], correct: 1, explanation: 'Future perfect: will have + past participle.', level: 'SMA' },
  { question: 'Kalimat dengan "no sooner...than" yang benar?', options: ['No sooner had she arrived than it rained', 'No sooner she arrived than it rained', 'No sooner had she arrived when it rained', 'No sooner she had arrived than it rained'], correct: 0, explanation: '"No sooner" menggunakan inversion dan diikuti "than".', level: 'SMA' },
  { question: 'Mana yang benar: future continuous?', options: ['She will studying tomorrow', 'She will be study tomorrow', 'She will be studying tomorrow', 'She will been studying tomorrow'], correct: 2, explanation: 'Future continuous: will be + verb-ing.', level: 'SMA' },
  { question: 'Pilih kalimat dengan absolute phrase yang benar:', options: ['The weather being fine, we went out', 'The weather being fine, and we went out', 'Being fine weather, we went out', 'Weather was fine, we went out'], correct: 0, explanation: 'Absolute phrase: noun + participle.', level: 'SMA' },
  { question: 'Mana kalimat dengan emphasis yang benar?', options: ['She does like coffee', 'She does likes coffee', 'She do likes coffee', 'She does liked coffee'], correct: 0, explanation: 'Emphatic do/does digunakan dengan bentuk dasar kata kerja.', level: 'SMA' },
  { question: 'Kalimat dengan "hardly...when" yang benar?', options: ['Hardly had he arrived when she called', 'Hardly he had arrived when she called', 'Hardly had he arrived before she called', 'Hardly he arrived when she called'], correct: 0, explanation: '"Hardly" menggunakan inversion.', level: 'SMA' },
  { question: 'Mana yang merupakan contoh hedging language?', options: ['This is definitely true', 'This might possibly be true', 'This is absolutely certain', 'This is clearly evident'], correct: 1, explanation: 'Hedging menggunakan modalitas untuk mengurangi kepastian.', level: 'SMA' },
  { question: 'Pilih kalimat pasif future perfect yang benar:', options: ['The project will be completed by Monday', 'The project will have been completed by Monday', 'The project has been completed by Monday', 'The project would have been completed by Monday'], correct: 1, explanation: 'Passive future perfect: will have been + past participle.', level: 'SMA' },
  { question: 'Mana kalimat dengan nominal clause yang benar?', options: ['That she passed surprised us', 'That she passed, it surprised us', 'What she passed surprised us', 'Her passing it surprised us'], correct: 0, explanation: 'Nominal clause berfungsi sebagai subjek kalimat.', level: 'SMA' },
  { question: 'Kalimat dengan "not only...but also" yang benar?', options: ['Not only she sings but also she dances', 'Not only does she sing but she also dances', 'Not only she does sing but also she dances', 'Not only sing but also dance she'], correct: 1, explanation: '"Not only" di awal menggunakan inversion.', level: 'SMA' },
  { question: 'Mana yang merupakan participial phrase?', options: ['Running fast is healthy', 'Written in ink, the letter was clear', 'She likes running fast', 'He suggested running fast'], correct: 1, explanation: 'Participial phrase memodifikasi noun.', level: 'SMA' },
  { question: 'Pilih bentuk yang benar untuk unreal past:', options: ['I wish I went there yesterday', 'I wish I had gone there yesterday', 'I wish I have gone there yesterday', 'I wish I would go there yesterday'], correct: 1, explanation: '"wish" + past perfect untuk situasi tidak nyata di masa lalu.', level: 'SMA' },
  { question: 'Mana kalimat dengan future in the past yang benar?', options: ['She said she will come', 'She said she would come', 'She said she comes', 'She said she came'], correct: 1, explanation: '"would" digunakan untuk future in the past.', level: 'SMA' },
  { question: 'Kalimat dengan non-defining relative clause yang benar?', options: ['The man who is tall is my friend', 'The man, who is tall, is my friend', 'The man that is tall is my friend', 'The man, that is tall, is my friend'], correct: 1, explanation: 'Non-defining relative clause menggunakan koma dan tidak memakai "that".', level: 'SMA' },
  { question: 'Mana yang merupakan mixed conditional?', options: ['If I studied, I would pass', 'If I had studied, I would have passed', 'If I had studied, I would be rich now', 'If I study, I will pass'], correct: 2, explanation: 'Mixed conditional: type 3 + type 2 menggabungkan past dan present.', level: 'SMA' },
  { question: 'Pilih kalimat dengan reduced relative clause yang benar:', options: ['The man who is sitting there is my uncle', 'The man sitting there is my uncle', 'The man is sitting there is my uncle', 'The man, sitting there, is my uncle'], correct: 1, explanation: 'Reduced relative clause menghilangkan who/which + to be.', level: 'SMA' },
  { question: 'Mana yang benar: present perfect continuous?', options: ['She have been studying for hours', 'She has been studying for hours', 'She has been study for hours', 'She has been studied for hours'], correct: 1, explanation: 'Present perfect continuous: has/have been + verb-ing.', level: 'SMA' },
  { question: 'Kalimat dengan fronting yang benar?', options: ['Beautiful she is', 'Beautiful is she', 'She is very beautiful', 'Very beautiful she'], correct: 1, explanation: 'Fronting memindahkan elemen ke depan kalimat untuk penekanan.', level: 'SMA' },
  { question: 'Mana yang merupakan stative verb?', options: ['Run', 'Jump', 'Know', 'Eat'], correct: 2, explanation: '"Know" adalah stative verb yang tidak digunakan dalam progressive tense.', level: 'SMA' },
  { question: 'Pilih kalimat dengan discourse marker yang benar:', options: ['However, the plan failed', 'However but the plan failed', 'However although the plan failed', 'However and the plan failed'], correct: 0, explanation: '"However" adalah discourse marker untuk kontras.', level: 'SMA' },
  { question: 'Mana kalimat dengan "as if" yang benar?', options: ['She looks as if she is tired', 'She looks as if she was tired', 'She looks as if she were tired', 'She looks as if she be tired'], correct: 2, explanation: '"as if" diikuti past tense/subjunctive untuk situasi tidak nyata.', level: 'SMA' },
  { question: 'Kalimat dengan emphatic inversion yang benar?', options: ['Never I have seen this before', 'Never have I seen this before', 'Never I had seen this before', 'Never seen I have this before'], correct: 1, explanation: 'Setelah never/rarely/seldom digunakan inversion.', level: 'SMA' },
  { question: 'Mana yang benar: would rather?', options: ['I would rather she went home', 'I would rather she goes home', 'I would rather she go home', 'I would rather she had gone home'], correct: 0, explanation: '"would rather" + subjek + past tense untuk preferensi tentang orang lain.', level: 'SMA' },
  { question: 'Pilih kalimat dengan concessive clause yang benar:', options: ['Despite she was tired, she worked', 'Despite being tired, she worked', 'Despite of being tired, she worked', 'Despite to be tired, she worked'], correct: 1, explanation: '"Despite" diikuti noun/gerund, bukan clause.', level: 'SMA' },
  { question: 'Mana kalimat dengan causative "have" yang benar?', options: ['She had her car repaired', 'She had her car repair', 'She had her car repairing', 'She had repaired her car herself'], correct: 0, explanation: 'Causative have: have + object + past participle.', level: 'SMA' },
  { question: 'Kalimat dengan adverbial clause of purpose yang benar?', options: ['She studied hard so she passed', 'She studied hard in order to pass', 'She studied hard for passing', 'She studied hard due to passing'], correct: 1, explanation: '"in order to" menyatakan tujuan.', level: 'SMA' },
  { question: 'Mana yang merupakan preposition of manner?', options: ['She came by car', 'She came from London', 'She came in the morning', 'She came at noon'], correct: 0, explanation: '"by" digunakan untuk cara/alat transportasi.', level: 'SMA' },
  { question: 'Pilih kalimat dengan get + past participle yang benar:', options: ['She got her hair cut', 'She got her hair cuts', 'She got her hair cutting', 'She got cutting her hair'], correct: 0, explanation: 'Causative get: get + object + past participle.', level: 'SMA' },
  { question: 'Mana kalimat dengan progressive passive yang benar?', options: ['The building is being constructed', 'The building is been constructed', 'The building was constructing', 'The building is constructing'], correct: 0, explanation: 'Progressive passive: is/are being + past participle.', level: 'SMA' },
  { question: 'Kalimat dengan "suppose" yang benar?', options: ['She is supposed to arrived', 'She is supposed to arrive', 'She supposed to arrive', 'She is suppose to arrive'], correct: 1, explanation: '"be supposed to" + infinitive.', level: 'SMA' },
  { question: 'Mana yang benar: "let" dalam causative?', options: ['She let her child to go', 'She let her child go', 'She let her child going', 'She let her child goes'], correct: 1, explanation: 'Causative let: let + object + bare infinitive.', level: 'SMA' },
  { question: 'Pilih kalimat dengan adverb clause of concession yang benar:', options: ['Although she studied, but she failed', 'Although she studied, she failed', 'Although she studied, yet she failed', 'Although but she studied, she failed'], correct: 1, explanation: '"Although" tidak digunakan bersamaan dengan "but" atau "yet".', level: 'SMA' },
  { question: 'Mana yang merupakan phrasal verb separable?', options: ['Look after', 'Run into', 'Turn off the light / Turn the light off', 'Get along with'], correct: 2, explanation: 'Phrasal verb separable dapat dipisah oleh objek.', level: 'SMA' },
  { question: 'Kalimat dengan "had better" yang benar?', options: ['You had better to go now', 'You had better going now', 'You had better go now', 'You had better gone now'], correct: 2, explanation: '"had better" + bare infinitive.', level: 'SMA' },
  { question: 'Mana kalimat dengan "seem" yang benar?', options: ['She seems to be happy', 'She seems to being happy', 'She seems being happy', 'She seems be happy'], correct: 0, explanation: '"seem" + to infinitive.', level: 'SMA' },
  { question: 'Pilih kalimat dengan anaphoric reference yang benar:', options: ['John arrived. John was tired.', 'John arrived. He was tired.', 'John arrived. John was he tired.', 'John arrived. He John was tired.'], correct: 1, explanation: 'Anaphoric reference menggunakan pronoun untuk merujuk ke noun sebelumnya.', level: 'SMA' },
  { question: 'Mana yang benar: passive infinitive?', options: ['She wants to be praised', 'She wants to being praised', 'She wants to have praised', 'She wants praising'], correct: 0, explanation: 'Passive infinitive: to be + past participle.', level: 'SMA' },
  { question: 'Kalimat dengan "so...that" yang benar?', options: ['She was so tired that she slept', 'She was so tired that she can sleep', 'She was so tired so she slept', 'She was so tired, that she slept'], correct: 0, explanation: '"so...that" menyatakan hasil/akibat.', level: 'SMA' },
  { question: 'Mana yang merupakan existential sentence?', options: ['The cat is on the mat', 'There is a cat on the mat', 'A cat sits on the mat', 'On the mat sits a cat'], correct: 1, explanation: 'Existential sentence dimulai dengan "There is/are".', level: 'SMA' },
  { question: 'Pilih kalimat dengan nominal relative clause yang benar:', options: ['What she said was wrong', 'That she said was wrong', 'Which she said was wrong', 'Who she said was wrong'], correct: 0, explanation: '"What" sebagai nominal relative clause (= the thing that).', level: 'SMA' },
  { question: 'Mana kalimat dengan conditional inversion yang benar?', options: ['Should she need help, call me', 'If should she need help, call me', 'She should need help, call me', 'Should if she need help, call me'], correct: 0, explanation: 'Conditional inversion: Should + subject + verb (formal).', level: 'SMA' },
  { question: 'Kalimat dengan "used to" vs "be used to" yang benar?', options: ['She is used to live here (= kebiasaan masa kini)', 'She used to living here (= kebiasaan masa lalu)', 'She is used to living here (= terbiasa sekarang)', 'She used to live here = She is used to living here (= sama)'], correct: 2, explanation: '"be used to" + gerund = terbiasa sekarang.', level: 'SMA' },
  { question: 'Mana yang merupakan content clause?', options: ['She knows where he lives', 'She went where he lives', 'She looked where he lives', 'She walked where he lives'], correct: 0, explanation: 'Content clause berfungsi sebagai objek dari verb of thinking/knowing.', level: 'SMA' },
  { question: 'Pilih kalimat dengan zero conditional yang benar:', options: ['If you heat ice, it melts', 'If you heat ice, it will melt', 'If you heat ice, it would melt', 'If you heat ice, it melted'], correct: 0, explanation: 'Zero conditional: If + present simple, present simple (fakta umum).', level: 'SMA' },
  { question: 'Mana kalimat dengan "have something done" yang menyatakan pengalaman negatif?', options: ['She had her bag stolen', 'She had her bag steal', 'She had her bag to steal', 'She had stolen her bag'], correct: 0, explanation: '"have + object + past participle" bisa menyatakan pengalaman tidak menyenangkan.', level: 'SMA' },
  { question: 'Kalimat dengan "it\'s time" yang benar?', options: ["It's time you go to bed", "It's time you went to bed", "It's time to went to bed", "It's time you will go to bed"], correct: 1, explanation: '"It\'s time" + past tense menyatakan sudah saatnya.', level: 'SMA' },
  { question: 'Mana yang merupakan tag question yang benar untuk kalimat negatif?', options: ["She doesn't like it, doesn't she?", "She doesn't like it, does she?", "She doesn't like it, is she?", "She doesn't like it, isn't she?"], correct: 1, explanation: 'Tag question dari kalimat negatif adalah positif.', level: 'SMA' },
  { question: 'Pilih kalimat dengan adjectival clause of reason yang benar:', options: ['The reason why she left was unclear', 'The reason because she left was unclear', 'The reason for why she left was unclear', 'The reason of why she left was unclear'], correct: 0, explanation: '"the reason why" atau "the reason that" adalah bentuk yang benar.', level: 'SMA' },
  { question: 'Mana kalimat dengan "such...that" yang benar?', options: ['It was such a hot day that we stayed inside', 'It was such hot day that we stayed inside', 'It was such a hot day so we stayed inside', 'It was such hot that we stayed inside'], correct: 0, explanation: '"such + a/an + adjective + noun + that".', level: 'SMA' },
  { question: 'Kalimat dengan "need" sebagai modal yang benar?', options: ['You need not to worry', 'You need not worry', 'You need not worrying', 'You need not worried'], correct: 1, explanation: 'Modal "need" diikuti bare infinitive tanpa "to".', level: 'SMA' },
  { question: 'Mana yang benar: future perfect continuous?', options: ['By 5 PM, she will study for 3 hours', 'By 5 PM, she will have been studying for 3 hours', 'By 5 PM, she will be studying for 3 hours', 'By 5 PM, she has been studying for 3 hours'], correct: 1, explanation: 'Future perfect continuous: will have been + verb-ing.', level: 'SMA' },
  { question: 'Pilih kalimat dengan "appear" yang benar:', options: ['She appears to have forgotten', 'She appears having forgotten', 'She appears to have be forgotten', 'She appears to be forgotten'], correct: 0, explanation: '"appear" + to have + past participle untuk past reference.', level: 'SMA' },
  { question: 'Mana kalimat dengan "the + adjective" yang benar?', options: ['The poor needs help', 'The poors need help', 'The poor need help', 'The poor people need help'], correct: 2, explanation: '"the + adjective" bersifat plural dan tidak perlu "-s".', level: 'SMA' },
  { question: 'Kalimat dengan "as...as" comparison yang benar?', options: ['She is as tall like him', 'She is as tall as him', 'She is as tall than him', 'She is as tall more than him'], correct: 1, explanation: 'Perbandingan setara: as + adjective + as.', level: 'SMA' },
  { question: 'Mana yang benar untuk unreal conditional present?', options: ['If I am rich, I will buy a house', 'If I were rich, I would buy a house', 'If I was rich, I will buy a house', 'If I had been rich, I would buy a house'], correct: 1, explanation: 'Conditional type 2: If + past simple (were), would + infinitive.', level: 'SMA' },
  { question: 'Pilih kalimat dengan "rather than" yang benar:', options: ['She runs rather than walking', 'She runs rather than walk', 'She runs rather than to walk', 'She runs rather than walked'], correct: 1, explanation: '"rather than" diikuti bare infinitive.', level: 'SMA' },
  { question: 'Mana kalimat dengan "no matter" yang benar?', options: ['No matter what she does, she always fails', 'No matter what does she do, she always fails', 'No matter she does what, she always fails', 'No matter how does she do, she always fails'], correct: 0, explanation: '"No matter + question word + clause" adalah bentuk yang benar.', level: 'SMA' },
  { question: 'Kalimat dengan passive reporting verb yang benar?', options: ['It is said that she is rich', 'It is said that she be rich', 'It was said that she is rich', 'It says that she is rich'], correct: 0, explanation: 'Passive reporting: It is/was said/believed + that clause.', level: 'SMA' },
  { question: 'Mana yang merupakan contoh lexical cohesion?', options: ['She bought a car. The vehicle was red.', 'She bought a car. It was red.', 'She bought a car. The car was red.', 'She bought a car. This was red.'], correct: 0, explanation: 'Lexical cohesion menggunakan sinonim/hiponim untuk menghubungkan ide.', level: 'SMA' },
  { question: 'Pilih kalimat dengan fronted adverbial yang benar:', options: ['In the garden was she sitting', 'In the garden she was sitting', 'In the garden, she was sitting', 'She was sitting in the garden'], correct: 2, explanation: 'Fronted adverbial diikuti koma dan tidak memerlukan inversion pada afirmatif.', level: 'SMA' },
  { question: 'Mana kalimat dengan "have + object + bare infinitive" yang benar?', options: ['She had him to clean the room', 'She had him clean the room', 'She had him cleaning the room', 'She had him cleaned the room'], correct: 1, explanation: 'Causative have: had + object + bare infinitive.', level: 'SMA' },
  { question: 'Kalimat dengan "let alone" yang benar?', options: ['She can\'t walk, let alone run', 'She can\'t walk, let alone to run', 'She can\'t walk, let alone running', 'She can\'t walk, let alone ran'], correct: 0, explanation: '"let alone" + bare infinitive menyatakan sesuatu yang lebih tidak mungkin.', level: 'SMA' },
  { question: 'Mana yang merupakan compound adjective?', options: ['She is tall', 'A well-known actor', 'The actor is well known', 'He acted well'], correct: 1, explanation: 'Compound adjective terdiri dari dua kata atau lebih yang memodifikasi noun.', level: 'SMA' },
  { question: 'Pilih kalimat dengan "as long as" yang benar:', options: ['You can stay as long as you want', 'You can stay as long as you will want', 'You can stay as long as you wanted', 'You can stay as long as wanting'], correct: 0, explanation: '"as long as" diikuti present tense untuk kondisi.', level: 'SMA' },
  { question: 'Mana kalimat dengan "make + object + adjective" yang benar?', options: ['The news made her to cry', 'The news made her crying', 'The news made her sad', 'The news made her sadly'], correct: 2, explanation: '"make + object + adjective" menyatakan hasil/keadaan.', level: 'SMA' },
  { question: 'Kalimat dengan cohesive device "moreover" yang benar?', options: ['She is kind; moreover, she is intelligent', 'She is kind; moreover but she is intelligent', 'She is kind; moreover so she is intelligent', 'She is kind; moreover and she is intelligent'], correct: 0, explanation: '"moreover" adalah additive discourse marker.', level: 'SMA' },
  { question: 'Mana yang benar untuk "prefer" + gerund?', options: ['She prefers to swim than running', 'She prefers swimming to running', 'She prefers swimming than running', 'She prefers to swim to run'], correct: 1, explanation: '"prefer" + gerund + to + gerund.', level: 'SMA' },
  { question: 'Pilih kalimat dengan "it goes without saying" yang benar:', options: ['It goes without saying that honesty is important', 'It goes without to say that honesty is important', 'It goes without saying honesty is important', 'It goes without say that honesty is important'], correct: 0, explanation: '"it goes without saying that" + clause.', level: 'SMA' },
  { question: 'Mana kalimat dengan "be about to" yang benar?', options: ['She is about to leaving', 'She is about to left', 'She is about to leave', 'She is about leaving'], correct: 2, explanation: '"be about to" + infinitive menyatakan akan segera terjadi.', level: 'SMA' },
  { question: 'Kalimat dengan "hardly any" yang benar?', options: ['There is hardly any water left', 'There is hardly any waters left', 'There are hardly any water left', 'There hardly is any water left'], correct: 0, explanation: '"hardly any" + uncountable noun + singular verb.', level: 'SMA' },
  { question: 'Mana yang merupakan metadiscourse marker?', options: ['First of all, I will explain', 'She went to school', 'The weather was fine', 'She likes coffee'], correct: 0, explanation: 'Metadiscourse markers mengorganisasi teks (First of all, In conclusion, etc).', level: 'SMA' },
  { question: 'Pilih kalimat dengan "make use of" yang benar:', options: ['She made a use of the opportunity', 'She made use of the opportunity', 'She made the use of the opportunity', 'She used an opportunity'], correct: 1, explanation: '"make use of" adalah fixed expression.', level: 'SMA' },
  { question: 'Mana kalimat dengan anticipatory it yang benar?', options: ['It is important that she studies', 'It is important she to study', 'It is important of her to study', 'It is important her studying'], correct: 0, explanation: 'Anticipatory it: It + adjective + that clause.', level: 'SMA' },
];

const filterByJenjang = (questions, jenjang) => {
  const level = jenjang === 'SD' ? 'SMP' : jenjang; // SD uses SMP level
  const filtered = questions.filter(q => q.level === level);
  return filtered.length >= 10 ? filtered : questions;
};

export default function GameGrammarMaster() {
  const jenjang = useSchoolJenjang();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showScore, setShowScore] = useState(false);
  const [questions, setQuestions] = useState([]);

  const startGame = () => {
    const pool = filterByJenjang(allQuestions, jenjang);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setQuestions(shuffled.slice(0, 10));
    setCurrentQuestion(0);
    setScore(0);
    setAnswered(false);
    setSelectedAnswer(null);
    setShowScore(false);
  };

  React.useEffect(() => {
    startGame();
  }, [jenjang]);

  const handleAnswer = (index) => {
    setSelectedAnswer(index);
    if (index === questions[currentQuestion].correct) {
      setScore(score + 10);
    }
    setAnswered(true);
  };

  const nextQuestion = () => {
    const nextQ = currentQuestion + 1;
    if (nextQ < questions.length) {
      setCurrentQuestion(nextQ);
      setAnswered(false);
      setSelectedAnswer(null);
    } else {
      setShowScore(true);
    }
  };

  const reset = () => {
    startGame();
  };

  if (!questions.length) {
    return <><StudentBackButton /><PageHeader title="📖 Grammar Master" description="Kuasai tata bahasa Inggris" /></>;
  }

  if (showScore) {
    return (
      <div>
        <StudentBackButton />
        <PageHeader title="📖 Grammar Master" description="Kuasai tata bahasa Inggris" />
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-8 text-center">
            <div className="text-6xl mb-4">🏆</div>
            <h2 className="text-3xl font-bold mb-4">Sempurna!</h2>
            <p className="text-5xl font-bold text-blue-600 mb-6">{score}/100</p>
            <Button
              onClick={reset}
              className="bg-blue-600 hover:bg-blue-700 px-8 py-3"
            >
              Main Lagi
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const q = questions[currentQuestion];

  return (
    <div>
      <StudentBackButton />
      <PageHeader title="📖 Grammar Master" description="Kuasai tata bahasa Inggris" />
      
      <Card className="max-w-2xl mx-auto mb-6">
        <CardContent className="p-6">
          <div className="flex justify-between mb-4">
            <p className="text-gray-600">Soal {currentQuestion + 1}/10</p>
            <p className="font-bold text-blue-600">Skor: {score}</p>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${((currentQuestion + 1) / 10) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8">
          <h2 className="text-xl font-bold mb-6">{q.question}</h2>
          <div className="space-y-3 mb-6">
            {q.options.map((option, index) => (
              <button
                key={index}
                onClick={() => !answered && handleAnswer(index)}
                disabled={answered}
                className={`w-full p-4 text-left rounded-lg border-2 font-semibold transition-all ${
                  selectedAnswer === index
                    ? index === q.correct
                      ? 'border-green-500 bg-green-50'
                      : 'border-red-500 bg-red-50'
                    : answered && index === q.correct
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-300 hover:border-blue-400'
                } ${answered ? 'cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {option}
              </button>
            ))}
          </div>

          {answered && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-6">
              <p className="font-semibold text-blue-900 mb-2">Penjelasan:</p>
              <p className="text-blue-800">{q.explanation}</p>
            </div>
          )}

          {answered && (
            <Button
              onClick={nextQuestion}
              className="w-full bg-blue-600 hover:bg-blue-700 py-3"
            >
              {currentQuestion === 9 ? 'Lihat Skor' : 'Berikutnya'}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
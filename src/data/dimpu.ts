import type { FriendProfile } from '../types';

export const DIMPU_PHOTO_URL = `${import.meta.env.BASE_URL}assets/aistudio/IMG_20261231_201300_74c5eb89.jpg`;

export const DIMPU_PROFILE: FriendProfile = {
  id: 'dimpu',
  name: 'Dimpu',
  from: 'Harshal N Raj',
  relationship: 'Classmate & study partner',
  starLabel: 'Dimpu',
  constellationOrder: 4,
  position: { x: 78, y: 30 },
  isFeatured: true,
  isPlaceholder: false,
  theme: 'academic',
  photoUrl: DIMPU_PHOTO_URL,
  photoCaption: 'Dimpu',
  envelopeTitle: 'A quick note before 2027',
  headline: 'A fresh start and big goals ahead',
  subtitle: 'The class topper',
  finalQuote:
    'Stay calm, stay patient, and keep putting in consistent effort—good things follow steady work.',
  hasLetter: true,
  unlocked: true,
  letter: [
    { text: 'Hey Dimpu!', bold: true },
    {
      text: 'Here is a quick New Year note for a solid study partner from class and my adjacent roll number.',
    },
    {
      text: 'From preparing before exams to discussing topics, figuring out difficult concepts, and sorting out last-minute doubts, it has been great having someone to study with. No doubt, you are the topper of the group—just keep that same consistency going.',
    },
    {
      text: 'If I ever scolded you or got angry while studying or during exam prep, I genuinely apologize for that. It was never meant in a bad way—just the moment and stress talking.',
    },
    {
      text: 'One honest thing going into this year: try not to get tensed unnecessarily. Most problems look much bigger in the moment than they actually are. Take things one step at a time, stay calm, and learn to be patient with yourself and the process.',
    },
    {
      text: 'Trust your preparation and keep a positive mindset—everything falls into place when you stay consistent.',
    },
    {
      text: 'Let us get placed this year itself!',
      highlight: true,
    },
    {
      text: 'Wishing you clear exams, strong marks, steady confidence, and a productive year ahead.',
    },
    {
      text: 'God bless you and your family with good health, peace, and happiness.',
    },
    { text: 'Happy New Year 2027, Dimpu! 😊', bold: true },
    { text: 'From,', bold: true, signature: true, lines: ['From,', 'Harshal N Raj'] },
  ],
};

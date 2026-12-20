import type { Entry } from "../types";
import cover from "../../assets/fields/rock-music.png";
import wishyouwerehere from "../../assets/detail/wishyouwerehere.jpg";
import okcomputer from "../../assets/detail/okcomputer.jpg";
import thewall from "../../assets/detail/thewall.jpg";
import gunsnroses from "../../assets/detail/gunsnroses.jpg";

export const rockMusic: Entry = {
  id: "rock-music",
  title: "Rock Music",
  subtitle: "Attitude, atmosphere, and a unique way of seeing the world.",
  cover: {
    src: cover,
    fit: "contain",
    alt: "Two men shaking hands on a film lot, one of them on fire.",
  },
  sections: [
    {
      heading: "What I Listen For",
      paragraphs: [
        "Rock music is another way for me to encounter worlds created by other people.",
        "To me, rock is not only about heavy guitars, distortion, or turning up the volume. What truly draws me in is the attitude behind it—the willingness to speak up about society, alienation, politics, memory, love, or simply the beautiful, strange feeling of just being alive.",
      ],
      gallery: [
        {
          src: okcomputer,
          caption: "Radiohead, OK Computer",
          alt: "Blue and white collage of a motorway interchange.",
        },
      ],
    },
    {
      heading: "Favorite Band & Album",
      paragraphs: [
        "My favorite band is undoubtedly Pink Floyd, and Wish You Were Here is the album I find myself returning to the most.",
        "What I love so much about Pink Floyd is that their music rarely feels like just a collection of songs. Instead, it feels like an atmosphere, a conversation, or even a vast landscape. The sound is completely inseparable from the ideas behind it.",
      ],
      gallery: [
        {
          src: wishyouwerehere,
          caption: "Pink Floyd, Wish You Were Here",
          alt: "Ink illustration of the album’s handshake with a burning man.",
        },
        {
          src: thewall,
          caption: "Pink Floyd, The Wall",
          alt: "Black line drawings breaking through a white brick wall.",
        },
      ],
    },
    {
      heading: "The Artist’s Signature",
      paragraphs: [
        "I think my taste in music is ultimately very similar to what I look for in video games and films.",
        "A piece of music becomes so much more interesting to me when I can truly feel the person behind it—a very personal, specific way of seeing the world, expressed entirely through sound.",
      ],
      gallery: [
        {
          src: gunsnroses,
          caption: "Guns N’ Roses, Appetite for Destruction",
          alt: "Five skulls arranged on a cross beneath a banner.",
        },
      ],
    },
  ],
};

import { Camera } from "lucide-react"

export type Features = typeof featureGroupOne

export const featureGroupOne = [
  {
    title: "Feature 1",
    text: "A descriptive text explaining your feature on more detail. Including an image of it on the side",
    imageSrc: "/images/placeholderImageGray.svg",
  },
  {
    title: "Feature 2",
    text: "A descriptive text explaining your feature on more detail. Including an image of it on the side",
    imageSrc: "/images/placeholderImageBlue.svg",
  },
  {
    title: "Feature 3",
    text: "A descriptive text explaining your feature on more detail. Including an image of it on the side",
    imageSrc: "/images/placeholderImagePurple.svg",
  },
  {
    title: "Feature 4",
    text: "A descriptive text explaining your feature on more detail. Including an image of it on the side",
    imageSrc: "/images/placeholderImageGreen.svg",
  },
]

export const featureGroupTwo = [
  {
    title: "Feature 1",
    text: "A longer text describing the feature and what benefits it has.",
    icon: <Camera className="mb-4" size={30} />,
  },
  {
    title: "Feature 2",
    text: "A longer text describing the feature and what benefits it has.",
    icon: <Camera className="mb-4" size={30} />,
  },
  {
    title: "Feature 3",
    text: "A longer text describing the feature and what benefits it has.",
    icon: <Camera className="mb-4" size={30} />,
  },
  {
    title: "Feature 4",
    text: "A longer text describing the feature and what benefits it has.",
    icon: <Camera className="mb-4" size={30} />,
  },
]

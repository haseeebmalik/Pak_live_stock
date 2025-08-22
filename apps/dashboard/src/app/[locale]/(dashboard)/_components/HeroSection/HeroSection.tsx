"use client"

import { Button } from "@package/ui/button"
import { Container } from "@package/ui/container"
import { Input } from "@package/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Typography } from "@package/ui/typography"
import { motion } from "framer-motion"
import { ArrowRightIcon, SearchIcon } from "lucide-react"

export function HeroSection() {
  return (
    <Container
      className="relative flex flex-col items-center justify-center overflow-hidden  py-24"
      id="hero-section"
    >
      {/* Background animation */}
      <div className="animate-gradient-x absolute inset-0 bg-gradient-to-br from-purple-700 via-blue-900 to-black" />
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

      <section className="relative z-10 flex w-full max-w-5xl flex-col items-center justify-center gap-8 px-4 text-center">
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          initial={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.8 }}
        >
          <Typography
            className="bg-gradient-to-r from-yellow-300 via-pink-400 to-purple-400  bg-clip-text text-4xl leading-tight text-transparent drop-shadow-xl sm:text-6xl md:text-5xl lg:text-4xl"
            variant="h4"
          >
            Buy. Sell. Grow — The Trusted Animal Hub
          </Typography>
        </motion.div>

        <Typography
          className="text-md max-w-2xl leading-relaxed text-gray-200 drop-shadow-md sm:text-2xl"
          variant="body"
        >
          Thousands of sellers. Verified animals
        </Typography>

        {/* Frosted glass search box */}
        <motion.div
          animate={{ opacity: 1, scale: 1 }}
          className="mt-10 flex w-full flex-col items-center gap-4 rounded-2xl bg-white/10 p-6 shadow-2xl backdrop-blur-xl sm:flex-row"
          initial={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <Input
            className="w-full rounded-xl bg-white/80 text-black placeholder:text-gray-500 sm:max-w-sm"
            placeholder="Search animal type or breed..."
          />
          <Select>
            <SelectTrigger className="w-full rounded-xl bg-white/80 sm:max-w-xs">
              <SelectValue placeholder="All Cities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="lahore">Lahore</SelectItem>
              <SelectItem value="karachi">Karachi</SelectItem>
              <SelectItem value="islamabad">Islamabad</SelectItem>
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger className="w-full rounded-xl bg-white/80 sm:max-w-xs">
              <SelectValue placeholder="Price Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0-10000">0 - 10,000</SelectItem>
              <SelectItem value="10001-50000">10,001 - 50,000</SelectItem>
              <SelectItem value="50001-100000">50,001 - 100,000</SelectItem>
              <SelectItem value="100001-500000">100,001 - 500,000</SelectItem>
            </SelectContent>
          </Select>
          <Button className="w-full rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 px-8 py-4 text-lg font-bold transition-transform hover:scale-105 sm:w-auto">
            <SearchIcon className="mr-2 size-5" />
            Search
          </Button>
        </motion.div>

        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="mt-6"
          initial={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <Button
            className="flex items-center gap-2 text-lg text-white hover:text-yellow-300"
            variant="link"
          >
            Advanced Filter <ArrowRightIcon className="size-5" />
          </Button>
        </motion.div>
      </section>
    </Container>
  )
}

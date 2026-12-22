// Every sport, in the order the website lists them. Each is its own folder; see kit.js.
import football from './football/index.js'
import basketball from './basketball/index.js'
import volleyball from './volleyball/index.js'
import cricket from './cricket/index.js'
import badminton from './badminton/index.js'
import tennis from './tennis/index.js'
import khokho from './khokho/index.js'

export const SPORTKIT = {
  Football: football, Basketball: basketball, Volleyball: volleyball, Cricket: cricket,
  Badminton: badminton, Tennis: tennis, 'Kho-Kho': khokho,
}

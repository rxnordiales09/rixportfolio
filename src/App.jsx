import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Stats from './components/Stats'
import Services from './components/Services'
import Portfolio from './components/Portfolio'
import FeaturedProject from './components/FeaturedProject'
import Process from './components/Process'
import Tools from './components/Tools'
import About from './components/About'
import WhyMe from './components/WhyMe'
import Testimonials from './components/Testimonials'
import Contact from './components/Contact'
import Footer from './components/Footer'

export default function App() {
  return (
    <>
      <Navbar />
      <main id="main">
        <Hero />
        <Stats />
        <Services />
        <Portfolio />
        <FeaturedProject />
        <Process />
        <Tools />
        <About />
        <WhyMe />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

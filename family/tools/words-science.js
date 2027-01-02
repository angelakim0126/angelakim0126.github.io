/* Word Guess: George's Science Olympiad words (4 to 8 letters), by event.
   WORD:clue shown as a hint and after the puzzle.
   After editing, run: node family/tools/build.js */
exports.remote = `
PIXEL:The smallest square in a digital image
RADAR:It sends out radio waves and times the echo, so it works at night and through clouds
LIDAR:It measures height by timing laser pulses
SENSOR:The part of a satellite that detects energy
ALBEDO:The fraction of sunlight a surface reflects; fresh snow has a high one
NADIR:The point on the ground directly below a satellite
SWATH:The strip of ground a satellite images as it passes over
THERMAL:The kind of infrared that shows how warm something is
INFRARED:Light with waves slightly longer than red; healthy leaves reflect a lot of it
VISIBLE:The part of the spectrum your eyes can see
SPECTRUM:The full range of light, from radio waves to gamma rays
RASTER:Map data stored as a grid of cells
VECTOR:Map data stored as points, lines and shapes
AEROSOL:Tiny particles floating in the air, such as dust or sea salt
CANOPY:The leafy top layer of a forest
BIOMASS:The total mass of living material in an area
CLIMATE:The long-term pattern of weather
CARBON:The element passed between air, oceans, plants and rocks in a famous cycle
OZONE:The gas high in the atmosphere that absorbs ultraviolet light
METHANE:A greenhouse gas released by wetlands, cattle and landfills
GLACIER:A slow river of ice that satellites watch shrink
RUNOFF:Water that flows over land instead of soaking in
DROUGHT:A long dry spell; it makes plants look less green from space
ALGAE:When these bloom, satellites see swirls of green in the water
EROSION:The wearing away and moving of soil and rock
LANDSAT:The satellite series that has imaged Earth's land since 1972
AQUA:The NASA satellite named for water, launched in 2002
TERRA:The NASA satellite named for land, launched in 1999
MODIS:The wide-view instrument carried on both Terra and Aqua
GRACE:The twin-satellite mission that measured gravity to track water and ice
SCATTER:What air does to blue light more than red light
REFLECT:To bounce light back
ABSORB:To take in light; chlorophyll does this to red and blue
EMIT:To give off energy
PASSIVE:A sensor that only collects energy already there, such as sunlight
ACTIVE:A sensor that sends out its own signal
PHOTON:A single particle of light
DOPPLER:The shift in frequency when a source moves; weather radar uses it
POLAR:An orbit that passes near the top and bottom of Earth
MOSAIC:Many images joined into one big picture
CONTOUR:A map line that joins points of equal height
URBAN:City land; it is often warmer than the countryside around it
WETLAND:Marsh or swamp; land soaked with water
TUNDRA:Cold, treeless land with frozen ground
DELTA:The fan of land where a river meets the sea
KELVIN:The temperature scale that starts at absolute zero
`;
exports.solar = `
CRATER:A bowl-shaped hole left by an impact
MANTLE:The layer between a planet's crust and core
CORE:The center of a planet
CRUST:The thin outer layer of a rocky world
REGOLITH:Loose dust and broken rock covering a moon or planet
BASALT:The dark volcanic rock that fills the Moon's maria
PLUME:A jet of water vapor and ice, like the ones from Enceladus
GEYSER:An eruption of water and steam, or of ice on a cold moon
TITAN:Saturn's largest moon, with lakes of liquid methane
EUROPA:Jupiter's icy moon with a salty ocean under its crust
CERES:The dwarf planet in the asteroid belt
TRITON:Neptune's big moon, which orbits backward
MARS:The planet where rovers study ancient lake beds
VENUS:The hottest planet, because of its thick carbon dioxide air
SATURN:The planet with the brightest rings
JUPITER:The largest planet
METEOR:The streak of light when space rock burns up in the air
COMET:An icy body that grows a tail near the Sun
KUIPER:The belt beyond Neptune where Pluto orbits
OORT:The far cloud of icy bodies where long-period comets come from
TIDAL:The kind of heating that keeps Io and Europa warm inside
PHOBOS:The larger moon of Mars
DEIMOS:The smaller moon of Mars
CALLISTO:Jupiter's moon with a very old, heavily cratered surface
GANYMEDE:The largest moon in the solar system
ROVER:A robot that drives across another world
LANDER:A spacecraft that touches down and stays in one place
PROBE:A spacecraft sent to explore without people
FLYBY:When a spacecraft passes a world without stopping
TRANSIT:When a planet crosses in front of its star and dims it
MICROBE:A living thing too small to see; the kind of life scientists look for
ORGANIC:Molecules built on carbon, which life uses
BRINE:Very salty water, which can stay liquid below freezing
AMMONIA:A chemical that helps water stay liquid at low temperatures
DAWN:The spacecraft that orbited both Vesta and Ceres
CASSINI:The spacecraft that orbited Saturn from 2004 to 2017
HUYGENS:The probe that landed on Titan in 2005
GALILEO:He discovered Jupiter's four largest moons in 1610
JUNO:The spacecraft that began orbiting Jupiter in 2016
ASTEROID:A rocky body; most orbit between Mars and Jupiter
BENNU:The asteroid that OSIRIS-REx brought samples back from
KEPLER:He showed that planets move in ellipses
CHARON:Pluto's largest moon
VOLCANO:Olympus Mons on Mars is a huge one
MAGMA:Melted rock below the surface
PLUTO:The dwarf planet that New Horizons flew past in 2015
ECLIPSE:When one body moves into another's shadow
ORBIT:The path one body takes around another
`;
exports.circuit = `
VOLT:The unit of electric potential difference
AMPERE:The unit of current: one coulomb per second
WATT:The unit of power: one joule per second
JOULE:The unit of energy
COULOMB:The unit of electric charge
FARAD:The unit of capacitance
TESLA:The unit of magnetic field strength
CIRCUIT:A closed loop that current can flow around
SERIES:Parts connected one after another, so the same current goes through each
PARALLEL:Parts connected side by side, so each has the same voltage
RESISTOR:A part that limits current
BATTERY:It turns chemical energy into electrical energy
SWITCH:It opens or closes a circuit
FUSE:A thin wire that melts to stop too much current
DIODE:It lets current pass in only one direction
CHARGE:It can be positive or negative
CURRENT:The flow of charge
VOLTAGE:The push that drives current around a circuit
POWER:Voltage times current
ENERGY:Power multiplied by time
MAGNET:It has a north pole and a south pole
MOTOR:It turns electrical energy into motion
COPPER:The metal most wires are made of
SILVER:The best metal for conducting electricity
RUBBER:An insulator that covers wires
GROUND:The point in a circuit treated as zero volts
SHORT:A kind of circuit where current skips the load and gets dangerously large
ANODE:In a working battery, the negative end
CATHODE:In a working battery, the positive end
ELECTRON:The negative particle that moves through a wire
PROTON:The positive particle in the nucleus
STATIC:The kind of electricity you get from rubbing a balloon
COIL:Wire wound in loops; current makes it act like a magnet
RELAY:A switch worked by an electromagnet
AMMETER:It measures current and is connected in series
LOAD:The part of a circuit that uses the energy, like a bulb
NODE:A point where circuit branches meet
BULB:It lights up when current heats its filament
TERMINAL:The end of a battery where you connect a wire
SOLENOID:A long coil that makes a nearly even magnetic field inside
VOLTA:He built the first true battery, around 1800
FARADAY:He discovered that a changing magnetic field makes a current
AMPS:Volts divided by ohms gives you these
DIRECT:The kind of current a battery supplies
OPEN:A circuit with a gap, so no current flows
POLARITY:Which end is positive and which is negative
`;

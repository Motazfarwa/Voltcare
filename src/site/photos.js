/* Photos used on the Ampère and Cellia websites.
   They are free photos from Unsplash (unsplash.com/license: free for commercial use, no credit required),
   loaded directly by the visitor's browser. To use your own pictures, put the files in
   frontend/public/images/ and replace a URL with "/images/your-file.jpg".
   If a photo can't load, the site shows a drawn illustration instead, so nothing ever looks broken. */
const u = (id, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const PHOTOS = {
  mechanic: u("1632733711679-529326f6db12"),        // a mechanic working on a car's engine
  engineBay: u("1487754180451-c456f719a1fc"),       // mechanic in an engine bay
  battery12v: u("1765211003026-f7666ea3a948", 1000), // car battery with cables
  batteryBench: u("1676337167498-ceac1d6dafba", 1000), // battery and charger on a bench
  hybridBadge: u("1741008978573-a1730bacbca5", 1000), // Toyota hybrid badge and tail light
  evCharging: u("1593941707874-ef25b8b4a92b"),      // charging cable plugged into a car
  evCharging2: u("1593941707882-a5bba14938c7", 1000),
  evEngine: u("1767990495521-95cceb571125", 1000),  // electric car battery and wiring
  workshop: u("1619505372149-07875c35b313"),        // cars in front of a workshop
  lift: u("1723099971299-3789db53604c", 1200),      // car on a lift
  underCar: u("1702146713858-8e7d1cc29fe8", 1200),  // mechanic under a car
  road: u("1551952237-954a0e68786c"),               // car on an empty road
  whiteCar: u("1627028410682-5f777d6ebf13", 1200),  // white sedan on the road
};

/* Real cars, used by the VoltCare website (each one checked: it exists and shows what the comment says). */
export const CARS = {
  teslaDusk: u("1536700503339-1e4b06520771", 2200),   // black electric saloon driving at dusk, headlights on
  corollaHybrid: u("1619682817481-e994891cd1f5", 2000), // white Toyota Corolla hybrid, light trails behind
  evParking: u("1617886322168-72b886573c35", 2000),   // electric car charging in a car park
  priusRoad: u("1551952237-954a0e68786c", 1600),      // Toyota Prius on a mountain road
  model3Hills: u("1560958089-b8a1929cea89", 1400),    // white electric car in the hills
  evFront: u("1620891549027-942fdc95d3f5", 1400),     // electric saloon, front view at sunset
  volvoSuv: u("1629897048514-3dd7414fe72a", 1400),    // blue SUV in a field (plug-in hybrids)
  camry: u("1621007947382-bb3c3994e3fb", 1400),       // grey Toyota Camry hybrid in a car park
  nissan: u("1609521263047-f8f205293f24", 1400),      // Nissan crossover at night
  chargePlug: u("1593941707882-a5bba14938c7", 1400),  // charging plug in the car's socket
  evSign: u("1594535182308-8ffefbb661e1", 1200),      // green charging bay marking
  mechanic: u("1615906655593-ad0386982a0f", 1600),    // technician working in an engine bay
  headlight: u("1554744512-d6c603f27c54", 1400),      // red electric car, headlight close-up
};

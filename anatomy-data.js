/* Anatomy page data: the 206 bones and the organs of five body systems.
   Every part has a name, a region, and a short plain-language description.
   The drawing for each part is in anatomy.js (same ids). */

const ANATOMY_MODES = [
  { id: "skeletal", icon: "🦴", label: "Skeletal", blurb: "206 bones hold the body up, protect the organs, and give muscles something to pull on." },
  { id: "muscular", icon: "💪", label: "Muscular", blurb: "The body has more than 600 skeletal muscles that pull on the bones to move it. This view shows the larger ones you can see from the front." },
  { id: "integumentary", icon: "🖐️", label: "Skin", blurb: "The skin, hair, and nails cover and protect the body. The magnified slice of skin on the left shows what is under the surface." },
  { id: "digestive", icon: "🍽️", label: "Digestive", blurb: "Breaks food down into nutrients the body can absorb, and gets rid of what's left." },
  { id: "respiratory", icon: "🫁", label: "Respiratory", blurb: "Brings oxygen into the blood and takes carbon dioxide out." },
  { id: "circulatory", icon: "❤️", label: "Circulatory", blurb: "The heart and blood vessels carry blood, oxygen, and nutrients around the body." },
  { id: "nervous", icon: "🧠", label: "Nervous", blurb: "The brain, spinal cord, and nerves send signals that control the body." },
  { id: "urinary", icon: "💧", label: "Urinary", blurb: "Filters the blood, removes waste, and balances the body's water and salts." },
  { id: "endocrine", icon: "🧪", label: "Endocrine", blurb: "Glands that make hormones, chemical messengers that control growth, energy, stress, and sleep." },
  { id: "lymphatic", icon: "🛡️", label: "Lymphatic and immune", blurb: "Collects fluid that leaks out of the blood and helps defend the body against germs." },
  { id: "all", icon: "🧍", label: "All systems", blurb: "Every system together. Switch each one on or off to see how they overlap. The muscles and skin start switched off, because they cover the rest." }
];

/* ---------- BONES ---------- */
const BONES = [];
(function () {
  const AX = "Axial skeleton", AP = "Appendicular skeleton";
  const up = s => s.charAt(0).toUpperCase() + s.slice(1);
  function add(id, name, region, group, text) { BONES.push({ id, name, region, group, text }); }
  function pair(base, name, region, group, text) {
    add(base + "-r", "Right " + name.toLowerCase(), region, group, text);
    add(base + "-l", "Left " + name.toLowerCase(), region, group, text);
  }
  const SKC = "Skull (cranium)", SKF = "Skull (face)";

  // Skull: 8 cranial + 14 facial
  add("frontal", "Frontal bone", SKC, AX, "The forehead bone. It forms the roof of the eye sockets and protects the front of the brain. Air-filled spaces inside it, the frontal sinuses, make the skull lighter.");
  pair("parietal", "Parietal bone", SKC, AX, "One of two large bones that make up most of the roof and upper sides of the skull. The two meet along the top of the head at the sagittal suture.");
  pair("temporal", "Temporal bone", SKC, AX, "Forms the side and base of the skull, around the ear. It houses the middle and inner ear and has the socket where the jaw hinges.");
  add("occipital", "Occipital bone", SKC, AX, "The bone at the back and base of the skull. A large hole in it, the foramen magnum, lets the spinal cord pass up to the brain.");
  add("sphenoid", "Sphenoid bone", SKC, AX, "A butterfly-shaped bone deep in the middle of the skull that connects nearly all the other skull bones. A small pocket in it holds the pituitary gland.");
  add("ethmoid", "Ethmoid bone", SKC, AX, "A delicate, spongy bone between the eye sockets that forms part of the roof and walls of the nasal cavity. Tiny holes in it let smell nerves reach the brain.");
  pair("maxilla", "Maxilla", SKF, AX, "The upper jaw. It holds the upper teeth and forms the roof of the mouth, part of the floor of each eye socket, and the sides of the nose.");
  pair("zygomatic", "Zygomatic bone", SKF, AX, "The cheekbone. It shapes the cheek, forms part of the eye socket, and joins the temporal bone to make the arch you can feel under your eye.");
  pair("nasal", "Nasal bone", SKF, AX, "One of two small bones that form the bridge of the nose. The rest of the nose is mostly cartilage.");
  pair("lacrimal", "Lacrimal bone", SKF, AX, "The smallest and most fragile bone of the face, in the inner corner of each eye socket. A groove in it carries tears from the eye down into the nose.");
  pair("palatine", "Palatine bone", SKF, AX, "An L-shaped bone behind the maxilla. It forms the back part of the hard palate (the roof of the mouth) and part of the floor and wall of the nose.");
  pair("concha", "Inferior nasal concha", SKF, AX, "A curled shelf of bone on the side wall of the nasal cavity. It slows, warms, and moistens the air you breathe in.");
  add("vomer", "Vomer", SKF, AX, "A thin, flat bone that forms the lower and back part of the nasal septum, the wall that divides the nose into a left and a right side.");
  add("mandible", "Mandible", SKF, AX, "The lower jaw. It is the strongest bone of the face and the only skull bone (apart from the ear bones) that moves. It holds the lower teeth.");

  // Ear bones
  pair("malleus", "Malleus (hammer)", "Ear", AX, "The malleus, or hammer, is attached to the eardrum. It picks up the vibrations of sound and passes them on to the incus.");
  pair("incus", "Incus (anvil)", "Ear", AX, "The incus, or anvil, sits between the malleus and the stapes and passes the vibrations of sound along the chain.");
  pair("stapes", "Stapes (stirrup)", "Ear", AX, "The stapes, or stirrup, is the smallest bone in the body, about 3 millimetres long. It passes sound vibrations into the fluid of the inner ear.");

  add("hyoid", "Hyoid bone", "Neck", AX, "A small U-shaped bone in the neck, below the jaw. It is the only bone that doesn't join directly to any other bone: muscles and ligaments hold it in place. It supports the tongue.");

  // Spine
  add("c1", "C1 (atlas)", "Spine: neck (cervical)", AX, "The atlas holds up the skull, like the Titan Atlas of myth holding up the sky. It has no body, and it is the joint that lets you nod 'yes'.");
  add("c2", "C2 (axis)", "Spine: neck (cervical)", AX, "The axis has a tooth-shaped peg, the dens, that the atlas turns around. That pivot lets you turn your head to say 'no'.");
  for (let i = 3; i <= 6; i++) add("c" + i, "C" + i, "Spine: neck (cervical)", AX, "One of the seven cervical vertebrae in the neck. These are the smallest of the spine, and holes in their sides carry arteries up to the brain.");
  add("c7", "C7 (vertebra prominens)", "Spine: neck (cervical)", AX, "The last neck vertebra. Its long spine makes the bump you can feel at the base of the back of your neck.");
  for (let i = 1; i <= 12; i++) {
    let t = "One of the twelve thoracic vertebrae in the upper and middle back. Each one joins a pair of ribs, so together they form the back of the rib cage.";
    if (i === 1) t = "T1 is the first thoracic vertebra. It joins the first pair of ribs and sits where the neck meets the chest.";
    if (i === 12) t = "T12 is the last thoracic vertebra. The lowest pair of ribs joins it, and below it the spine becomes the lumbar spine.";
    add("t" + i, "T" + i, "Spine: chest (thoracic)", AX, t);
  }
  for (let i = 1; i <= 5; i++) {
    let t = "One of the five lumbar vertebrae in the lower back. They are the largest bones of the spine because they carry most of the body's weight.";
    if (i === 5) t = "L5 is the lowest lumbar vertebra. It joins the spine to the sacrum and carries the greatest load of all the vertebrae.";
    add("l" + i, "L" + i, "Spine: lower back (lumbar)", AX, t);
  }
  add("sacrum", "Sacrum", "Pelvis", AX, "Five vertebrae fused into one triangular bone at the base of the spine. It wedges between the two hip bones and forms the back of the pelvis, so it belongs to both the spine and the pelvis.");
  add("coccyx", "Coccyx (tailbone)", "Pelvis", AX, "The tailbone, usually made of four small fused vertebrae, at the very bottom of the spine and the pelvis. It is what is left of a tail, and it gives some pelvic muscles a place to attach.");

  add("sternum", "Sternum (breastbone)", "Chest", AX, "A flat bone in the middle of the chest, made of three parts: the manubrium at the top, the body, and the small xiphoid process at the bottom. It protects the heart and joins the ribs through cartilage.");
  for (let i = 1; i <= 12; i++) {
    let kind = i <= 7 ? "true rib. It joins the sternum directly through its own strip of cartilage" : (i <= 10 ? "false rib. It joins the sternum indirectly, through the cartilage of the rib above it" : "floating rib. It has no front attachment and ends freely in the muscles of the side");
    let extra = i === 1 ? " The first rib is the shortest, broadest, and most curved." : (i === 12 ? " The twelfth rib is often the shortest." : "");
    pair("rib" + i, "Rib " + i, "Chest", AX, "Rib " + i + " is a " + kind + "." + extra);
  }

  // Shoulder and arm
  pair("clavicle", "Clavicle (collarbone)", "Shoulder", AP, "The collarbone links the arm to the breastbone. It holds the shoulder out to the side, and it is one of the most commonly broken bones.");
  pair("scapula", "Scapula (shoulder blade)", "Shoulder", AP, "A flat, triangular bone on the back of the rib cage. It forms the socket of the shoulder joint and gives many muscles a wide area to attach.");
  pair("humerus", "Humerus", "Arm", AP, "The upper arm bone. Its rounded top fits into the shoulder socket and its lower end forms the elbow. The 'funny bone' is really the ulnar nerve passing near the elbow.");
  pair("radius", "Radius", "Forearm", AP, "The forearm bone on the thumb side. It rotates around the ulna, which lets you turn your palm up or down.");
  pair("ulna", "Ulna", "Forearm", AP, "The forearm bone on the little-finger side. Its upper end forms the point of the elbow, called the olecranon.");

  // Wrist
  const carp = {
    scaphoid: ["Scaphoid", "The most often broken wrist bone, because people fall on an outstretched hand. It can heal slowly because little blood reaches it."],
    lunate: ["Lunate", "Named for its crescent shape, it sits in the middle of the wrist and connects the forearm bones to the hand."],
    triquetrum: ["Triquetrum", "A pyramid-shaped bone on the little-finger side of the wrist. Its name means 'three-cornered'."],
    pisiform: ["Pisiform", "The smallest wrist bone, shaped like a pea. It sits on top of the triquetrum and is embedded in a tendon, which makes it a sesamoid bone."],
    trapezium: ["Trapezium", "Sits at the base of the thumb. Its saddle-shaped joint with the first metacarpal gives the thumb its wide range of movement."],
    trapezoid: ["Trapezoid", "A small wedge-shaped wrist bone that connects to the metacarpal of the index finger."],
    capitate: ["Capitate", "The largest wrist bone, in the centre of the wrist. Its name means 'head-shaped' because of its rounded top."],
    hamate: ["Hamate", "Has a hook-shaped projection, the hamulus, on the palm side. It connects to the metacarpals of the ring and little fingers."]
  };
  Object.keys(carp).forEach(k => pair(k, carp[k][0], "Wrist (carpals)", AP, "A carpal bone, one of the eight small bones of the wrist, arranged in two rows of four. " + carp[k][1]));

  // Hand
  const fingers = ["thumb", "index", "middle", "ring", "little"];
  const fname = { thumb: "thumb", index: "index finger", middle: "middle finger", ring: "ring finger", little: "little finger" };
  for (let i = 1; i <= 5; i++) {
    pair("mc" + i, "Metacarpal " + i, "Hand (metacarpals)", AP, "One of the five long bones of the palm, numbered from the thumb side. Metacarpal " + i + " leads to the " + fname[fingers[i - 1]] + ".");
  }
  fingers.forEach(f => {
    const parts = f === "thumb" ? ["prox", "dist"] : ["prox", "mid", "dist"];
    parts.forEach(p => {
      const nm = { prox: "proximal phalanx", mid: "middle phalanx", dist: "distal phalanx" }[p];
      const tx = { prox: "the bone closest to the hand", mid: "the middle bone of the finger", dist: "the fingertip bone, which supports the nail and the fingertip" }[p];
      pair("hp-" + f + "-" + p, up(fname[f]) + ": " + nm, "Hand (finger bones)", AP, "A finger bone, or phalanx. This is " + tx + " in the " + fname[f] + ". The thumb has two phalanges and every other finger has three.");
    });
  });

  // Pelvis and leg
  pair("hip", "Hip bone", "Pelvis", AP, "Each hip bone is made of three bones, the ilium, ischium, and pubis, that fuse during childhood. The two hip bones meet at the front, and together with the sacrum and tailbone at the back they form the pelvis, the bowl-shaped ring that supports the spine and protects organs in the lower belly. The round socket on the outside is where the thigh bone fits.");
  pair("femur", "Femur", "Thigh", AP, "The thigh bone. It is the longest, heaviest, and strongest bone in the body, and its ball-shaped top fits into the hip socket.");
  pair("patella", "Patella (kneecap)", "Knee", AP, "A small triangular bone in front of the knee, set inside the tendon of the thigh muscles. It is the largest sesamoid bone in the body.");
  pair("tibia", "Tibia (shinbone)", "Lower leg", AP, "The larger of the two lower-leg bones. It carries most of the body's weight below the knee, and you can feel it along the front of your shin.");
  pair("fibula", "Fibula", "Lower leg", AP, "The thin bone on the outside of the lower leg. It carries little weight but gives muscles a place to attach and steadies the ankle.");

  // Ankle and foot
  const tars = {
    calcaneus: ["Calcaneus (heel bone)", "The heel bone, the largest bone of the foot. The Achilles tendon attaches to the back of it."],
    talus: ["Talus", "The ankle bone. It sits between the tibia and fibula above and the heel bone below, and passes the body's weight from the leg into the foot."],
    navicular: ["Navicular", "Its name means 'little boat'. It sits on the inner side of the foot and helps form the arch."],
    cuboid: ["Cuboid", "A cube-shaped bone on the outer side of the foot. It links the heel to the metatarsals of the two outer toes."],
    cune1: ["Medial cuneiform", "The biggest of the three wedge-shaped (cuneiform) bones in the middle of the foot. It sits on the inner side and supports the big toe's metatarsal."],
    cune2: ["Intermediate cuneiform", "The smallest of the three wedge-shaped (cuneiform) bones in the middle of the foot. It sits between the other two and supports the second metatarsal."],
    cune3: ["Lateral cuneiform", "The middle-sized wedge-shaped (cuneiform) bone of the foot. It sits on the outer side of the other two and supports the third metatarsal."]
  };
  Object.keys(tars).forEach(k => pair(k, tars[k][0], "Ankle (tarsals)", AP, "A tarsal bone, one of the seven bones of the ankle and back of the foot. " + tars[k][1]));
  for (let i = 1; i <= 5; i++) {
    pair("mt" + i, "Metatarsal " + i, "Foot (metatarsals)", AP, "One of the five long bones of the middle of the foot, numbered from the big-toe side. Metatarsal " + i + " leads to " + (i === 1 ? "the big toe, and it is the thickest" : "toe " + i) + ".");
  }
  const toes = [["hallux", "Big toe", ["prox", "dist"]], ["toe2", "Second toe", ["prox", "mid", "dist"]], ["toe3", "Third toe", ["prox", "mid", "dist"]], ["toe4", "Fourth toe", ["prox", "mid", "dist"]], ["toe5", "Little toe", ["prox", "mid", "dist"]]];
  toes.forEach(([id, label, ps]) => ps.forEach(p => {
    const nm = { prox: "proximal phalanx", mid: "middle phalanx", dist: "distal phalanx" }[p];
    pair("fp-" + id + "-" + p, label + ": " + nm, "Foot (toe bones)", AP, "A toe bone, or phalanx. This is the " + nm + " of the " + label.toLowerCase() + ". The big toe has two phalanges and each other toe has three.");
  }));
})();

/* ---------- ORGANS (systems other than the skeleton) ---------- */
const ORGANS = [
  // Digestive
  { id: "mouth", name: "Mouth", systems: ["digestive"], region: "Mouth and throat", text: "Where digestion starts. Teeth chew food into small pieces, and saliva from the salivary glands moistens it and begins to break down starch." },
  { id: "tongue", name: "Tongue", systems: ["digestive"], region: "Mouth and throat", text: "A muscle covered in taste buds. It moves food around the mouth and pushes it to the back of the throat when you swallow." },
  { id: "pharynx", name: "Pharynx (throat)", systems: ["digestive", "respiratory"], region: "Mouth and throat", text: "The throat, where the paths for air and food cross. When you swallow, a flap called the epiglottis closes over the windpipe so food goes down the right way." },
  { id: "esophagus", name: "Esophagus", systems: ["digestive"], region: "Food pipe and stomach", text: "A muscular tube about 25 centimetres long that carries food from the throat to the stomach. Waves of squeezing, called peristalsis, push the food along, even if you are upside down." },
  { id: "stomach", name: "Stomach", systems: ["digestive"], region: "Food pipe and stomach", text: "A stretchy, J-shaped bag that churns food with strong acid and enzymes until it becomes a thick liquid. It can comfortably hold about one litre." },
  { id: "liver", name: "Liver", systems: ["digestive"], region: "Liver, gallbladder, and pancreas", text: "The body's largest internal organ. It makes bile to help digest fats, cleans the blood, stores energy, and does hundreds of other jobs. It can regrow after part of it is removed." },
  { id: "gallbladder", name: "Gallbladder", systems: ["digestive"], region: "Liver, gallbladder, and pancreas", text: "A small pouch under the liver that stores bile. It squeezes the bile into the small intestine when you eat fatty food." },
  { id: "pancreas", name: "Pancreas", systems: ["digestive", "endocrine"], region: "Liver, gallbladder, and pancreas", text: "A long gland behind the stomach. It sends digestive enzymes to the small intestine and also makes hormones, insulin and glucagon, that control blood sugar." },
  { id: "small-intestine", name: "Small intestine", systems: ["digestive"], region: "Intestines", text: "A coiled tube around 6 metres long where most digestion happens and nearly all nutrients are absorbed. It has three parts: the duodenum, the jejunum, and the ileum." },
  { id: "cecum", name: "Cecum", systems: ["digestive"], region: "Intestines", text: "A pouch at the start of the large intestine, where the small intestine empties into it." },
  { id: "appendix", name: "Appendix", systems: ["digestive"], region: "Intestines", text: "A small finger-shaped pouch attached to the cecum. Its job isn't fully understood, but it may act as a store for helpful gut bacteria." },
  { id: "ascending-colon", name: "Ascending colon", systems: ["digestive"], region: "Intestines", text: "The first part of the large intestine, running up the right side of the belly. It starts absorbing water and salt from the leftovers of digestion." },
  { id: "transverse-colon", name: "Transverse colon", systems: ["digestive"], region: "Intestines", text: "The part of the large intestine that crosses the belly from right to left, hanging below the stomach." },
  { id: "descending-colon", name: "Descending colon", systems: ["digestive"], region: "Intestines", text: "The part of the large intestine running down the left side of the belly. It stores waste that is on its way out of the body." },
  { id: "sigmoid-colon", name: "Sigmoid colon", systems: ["digestive"], region: "Intestines", text: "The S-shaped last part of the colon. Its name comes from the Greek letter sigma. It leads into the rectum." },
  { id: "rectum", name: "Rectum", systems: ["digestive"], region: "Intestines", text: "The last part of the large intestine, where feces are held until you go to the toilet." },
  { id: "anus", name: "Anus", systems: ["digestive"], region: "Intestines", text: "The opening at the end of the digestive system. Rings of muscle called sphincters keep it closed until you choose to let waste out." },

  // Respiratory
  { id: "nasal-cavity", name: "Nasal cavity", systems: ["respiratory"], region: "Airways", text: "The space behind the nose. Hairs and sticky mucus trap dust and germs, and blood vessels warm the air before it travels on to the lungs." },
  { id: "larynx", name: "Larynx (voice box)", systems: ["respiratory"], region: "Airways", text: "The voice box. It holds the vocal cords, which vibrate as air passes over them to make sound. The bump on the front of the neck sometimes called the Adam's apple is part of it." },
  { id: "trachea", name: "Trachea (windpipe)", systems: ["respiratory"], region: "Airways", text: "A tube about 10 to 12 centimetres long, held open by C-shaped rings of cartilage. It carries air between the larynx and the lungs." },
  { id: "bronchus-r", name: "Right main bronchus", systems: ["respiratory"], region: "Airways", text: "The airway from the trachea to the right lung. It is wider and more upright than the left one, so things that are breathed in by accident more often end up in the right lung." },
  { id: "bronchus-l", name: "Left main bronchus", systems: ["respiratory"], region: "Airways", text: "The airway from the trachea to the left lung. It is longer and slopes more than the right main bronchus." },
  { id: "rul", name: "Right lung: upper lobe", systems: ["respiratory"], region: "Lungs", text: "The top of the right lung. The right lung has three lobes, which are sections separated by deep grooves." },
  { id: "rml", name: "Right lung: middle lobe", systems: ["respiratory"], region: "Lungs", text: "The middle of the right lung, a small wedge-shaped lobe at the front. Only the right lung has a middle lobe." },
  { id: "rll", name: "Right lung: lower lobe", systems: ["respiratory"], region: "Lungs", text: "The bottom of the right lung, which sits on the diaphragm. Inside the lungs, about 300 million tiny air sacs called alveoli pass oxygen into the blood." },
  { id: "lul", name: "Left lung: upper lobe", systems: ["respiratory"], region: "Lungs", text: "The top of the left lung. The left lung has two lobes and a notch, the cardiac notch, that makes room for the heart." },
  { id: "lll", name: "Left lung: lower lobe", systems: ["respiratory"], region: "Lungs", text: "The bottom of the left lung, which sits on the diaphragm." },
  { id: "diaphragm", name: "Diaphragm", systems: ["respiratory"], region: "Breathing muscle", text: "A dome-shaped muscle under the lungs. When it tightens and flattens, the chest grows bigger and air flows in. It does most of the work of breathing, and hiccups are spasms of it." },

  // Circulatory
  { id: "heart-ra", name: "Right atrium", systems: ["circulatory"], region: "Heart", text: "The upper right chamber of the heart. It receives blood that is low in oxygen from the body through the two big veins, the venae cavae." },
  { id: "heart-rv", name: "Right ventricle", systems: ["circulatory"], region: "Heart", text: "The lower right chamber of the heart. It pumps blood that is low in oxygen to the lungs to pick up more." },
  { id: "heart-la", name: "Left atrium", systems: ["circulatory"], region: "Heart", text: "The upper left chamber of the heart. It receives blood that is rich in oxygen from the lungs." },
  { id: "heart-lv", name: "Left ventricle", systems: ["circulatory"], region: "Heart", text: "The lower left chamber of the heart, with the thickest walls. It pumps blood rich in oxygen out through the aorta to the whole body." },
  { id: "pulmonary-arteries", name: "Pulmonary arteries", systems: ["circulatory"], region: "Heart and lung vessels", text: "These carry blood that is low in oxygen from the heart to the lungs. They are the only arteries in the body that carry blood low in oxygen." },
  { id: "pulmonary-veins", name: "Pulmonary veins", systems: ["circulatory"], region: "Heart and lung vessels", text: "These bring blood rich in oxygen from the lungs back to the heart. They are the only veins in the body that carry blood rich in oxygen." },
  { id: "svc", name: "Superior vena cava", systems: ["circulatory"], region: "Heart and lung vessels", text: "A large vein that brings blood from the head, neck, and arms down into the right atrium of the heart." },
  { id: "ivc", name: "Inferior vena cava", systems: ["circulatory"], region: "Heart and lung vessels", text: "The body's largest vein. It brings blood from the legs and the belly up into the right atrium of the heart." },
  { id: "aortic-arch", name: "Aorta: ascending part and arch", systems: ["circulatory"], region: "Aorta", text: "The aorta is the body's biggest artery. It leaves the heart, then curves over in an arch, and the arteries to the head and arms branch off the top of it." },
  { id: "aorta-thoracic", name: "Aorta: chest part", systems: ["circulatory"], region: "Aorta", text: "The part of the aorta that runs down through the chest next to the spine. Small branches feed the ribs and the organs of the chest." },
  { id: "aorta-abdominal", name: "Aorta: belly part", systems: ["circulatory"], region: "Aorta", text: "The part of the aorta in the belly. It sends branches to the stomach, liver, intestines, and kidneys before it splits in two at the bottom." },
  { id: "carotid-r", name: "Right common carotid artery", systems: ["circulatory"], region: "Neck and arm vessels", text: "A main artery of the neck that carries blood to the head and brain. You can feel its pulse at the side of your neck." },
  { id: "carotid-l", name: "Left common carotid artery", systems: ["circulatory"], region: "Neck and arm vessels", text: "A main artery of the neck that carries blood to the head and brain. You can feel its pulse at the side of your neck." },
  { id: "jugular-r", name: "Right jugular vein", systems: ["circulatory"], region: "Neck and arm vessels", text: "A big vein of the neck that drains blood from the brain and face back toward the heart." },
  { id: "jugular-l", name: "Left jugular vein", systems: ["circulatory"], region: "Neck and arm vessels", text: "A big vein of the neck that drains blood from the brain and face back toward the heart." },
  { id: "subclavian-r", name: "Right subclavian artery", systems: ["circulatory"], region: "Neck and arm vessels", text: "The artery that runs under the collarbone and carries blood to the arm. Its name means 'under the clavicle'." },
  { id: "subclavian-l", name: "Left subclavian artery", systems: ["circulatory"], region: "Neck and arm vessels", text: "The artery that runs under the collarbone and carries blood to the arm. Its name means 'under the clavicle'." },
  { id: "brachial-r", name: "Right brachial artery", systems: ["circulatory"], region: "Neck and arm vessels", text: "The main artery of the upper arm. It is the one used when your blood pressure is measured with a cuff." },
  { id: "brachial-l", name: "Left brachial artery", systems: ["circulatory"], region: "Neck and arm vessels", text: "The main artery of the upper arm. It is the one used when your blood pressure is measured with a cuff." },
  { id: "iliac-r", name: "Right common iliac artery", systems: ["circulatory"], region: "Leg vessels", text: "The aorta splits in two at the bottom of the belly. This is the branch that carries blood to the right side of the pelvis and the right leg." },
  { id: "iliac-l", name: "Left common iliac artery", systems: ["circulatory"], region: "Leg vessels", text: "The aorta splits in two at the bottom of the belly. This is the branch that carries blood to the left side of the pelvis and the left leg." },
  { id: "femoral-r", name: "Right femoral artery", systems: ["circulatory"], region: "Leg vessels", text: "The main artery of the thigh. Its pulse can be felt in the groin, where it runs close to the skin." },
  { id: "femoral-l", name: "Left femoral artery", systems: ["circulatory"], region: "Leg vessels", text: "The main artery of the thigh. Its pulse can be felt in the groin, where it runs close to the skin." },

  // Nervous
  { id: "cerebrum", name: "Cerebrum", systems: ["nervous"], region: "Brain", text: "The biggest part of the brain, split into two halves. It handles thinking, memory, language, movement, and the senses. Its wrinkled surface, the cortex, packs in billions of nerve cells." },
  { id: "cerebellum", name: "Cerebellum", systems: ["nervous"], region: "Brain", text: "The 'little brain' at the back and bottom of the head. It keeps your balance and smooths and coordinates your movements." },
  { id: "brainstem", name: "Brainstem", systems: ["nervous"], region: "Brain", text: "Connects the brain to the spinal cord. It controls automatic jobs that keep you alive, such as breathing, heart rate, and swallowing." },
  { id: "spinal-cord", name: "Spinal cord", systems: ["nervous"], region: "Spinal cord", text: "A thick bundle of nerves, about as wide as a finger, that runs down inside the spine. It carries signals between the brain and the body and handles quick reflexes." },
  { id: "vagus-r", name: "Right vagus nerve", systems: ["nervous"], region: "Nerves", text: "A long nerve that runs from the brainstem down through the neck and chest to the belly. Its name means 'wandering'. It helps control the heart, lungs, and digestion." },
  { id: "vagus-l", name: "Left vagus nerve", systems: ["nervous"], region: "Nerves", text: "A long nerve that runs from the brainstem down through the neck and chest to the belly. Its name means 'wandering'. It helps control the heart, lungs, and digestion." },
  { id: "plexus-r", name: "Right brachial plexus", systems: ["nervous"], region: "Nerves", text: "A network of nerves at the shoulder where the nerves from the neck regroup and split into the nerves of the arm." },
  { id: "plexus-l", name: "Left brachial plexus", systems: ["nervous"], region: "Nerves", text: "A network of nerves at the shoulder where the nerves from the neck regroup and split into the nerves of the arm." },
  { id: "median-r", name: "Right median nerve", systems: ["nervous"], region: "Nerves", text: "A nerve that runs down the arm into the hand and gives feeling to the thumb, index, and middle fingers. Squeezing it at the wrist causes carpal tunnel syndrome." },
  { id: "median-l", name: "Left median nerve", systems: ["nervous"], region: "Nerves", text: "A nerve that runs down the arm into the hand and gives feeling to the thumb, index, and middle fingers. Squeezing it at the wrist causes carpal tunnel syndrome." },
  { id: "ulnar-r", name: "Right ulnar nerve", systems: ["nervous"], region: "Nerves", text: "A nerve that runs down the inside of the arm. It passes close to the skin at the elbow, and knocking it there is what gives you the tingle of the 'funny bone'." },
  { id: "ulnar-l", name: "Left ulnar nerve", systems: ["nervous"], region: "Nerves", text: "A nerve that runs down the inside of the arm. It passes close to the skin at the elbow, and knocking it there is what gives you the tingle of the 'funny bone'." },
  { id: "sciatic-r", name: "Right sciatic nerve", systems: ["nervous"], region: "Nerves", text: "The longest and thickest nerve in the body, about as wide as a thumb. It runs from the lower back down the back of the leg." },
  { id: "sciatic-l", name: "Left sciatic nerve", systems: ["nervous"], region: "Nerves", text: "The longest and thickest nerve in the body, about as wide as a thumb. It runs from the lower back down the back of the leg." },

  // Urinary
  { id: "kidney-r", name: "Right kidney", systems: ["urinary"], region: "Kidneys and bladder", text: "One of two bean-shaped organs about the size of a fist, at the back of the belly. Together the kidneys filter all of the body's blood many times a day. The right one sits a little lower, under the liver." },
  { id: "kidney-l", name: "Left kidney", systems: ["urinary"], region: "Kidneys and bladder", text: "One of two bean-shaped organs about the size of a fist, at the back of the belly. They clean the blood, remove waste, and make urine." },
  { id: "ureter-r", name: "Right ureter", systems: ["urinary"], region: "Kidneys and bladder", text: "A thin tube, about 25 centimetres long, that carries urine from the right kidney down to the bladder. Muscle in its wall squeezes the urine along." },
  { id: "ureter-l", name: "Left ureter", systems: ["urinary"], region: "Kidneys and bladder", text: "A thin tube, about 25 centimetres long, that carries urine from the left kidney down to the bladder. Muscle in its wall squeezes the urine along." },
  { id: "bladder", name: "Bladder", systems: ["urinary"], region: "Kidneys and bladder", text: "A stretchy bag of muscle in the pelvis that stores urine. An adult bladder usually holds about half a litre before it feels full." },
  { id: "urethra", name: "Urethra", systems: ["urinary"], region: "Kidneys and bladder", text: "The tube that carries urine from the bladder out of the body. A ring of muscle keeps it closed until you choose to go. Its length and shape vary from person to person, so this site shows a simple, short version." },

  // Endocrine
  { id: "hypothalamus", name: "Hypothalamus", systems: ["endocrine", "nervous"], region: "Glands", text: "A small area at the base of the brain that links the nervous system to the hormone system. It controls hunger, thirst, body temperature, and sleep, and it tells the pituitary gland what to do." },
  { id: "pituitary", name: "Pituitary gland", systems: ["endocrine"], region: "Glands", text: "A pea-sized gland under the brain, often called the 'master gland' because its hormones control many of the other glands. It sits in a small pocket of the sphenoid bone." },
  { id: "pineal", name: "Pineal gland", systems: ["endocrine"], region: "Glands", text: "A tiny pinecone-shaped gland deep in the brain. It makes melatonin, the hormone that helps set your sleep and wake cycle." },
  { id: "thyroid", name: "Thyroid gland", systems: ["endocrine"], region: "Glands", text: "A butterfly-shaped gland at the front of the neck. Its hormones set how fast the body uses energy, which is called your metabolism." },
  { id: "parathyroids", name: "Parathyroid glands", systems: ["endocrine"], region: "Glands", text: "Four tiny glands, each about the size of a grain of rice, on the back of the thyroid. Their hormone keeps the amount of calcium in the blood steady, which bones, nerves, and muscles all need." },
  { id: "thymus", name: "Thymus", systems: ["endocrine", "lymphatic"], region: "Immune organs", text: "A gland behind the breastbone where young white blood cells, called T cells, learn to recognise germs. It is biggest in childhood and slowly shrinks with age." },
  { id: "adrenal-r", name: "Right adrenal gland", systems: ["endocrine"], region: "Glands", text: "A small gland that sits on top of the kidney. It makes adrenaline, which gets the body ready for 'fight or flight', and cortisol, which helps the body cope with stress." },
  { id: "adrenal-l", name: "Left adrenal gland", systems: ["endocrine"], region: "Glands", text: "A small gland that sits on top of the kidney. It makes adrenaline, which gets the body ready for 'fight or flight', and cortisol, which helps the body cope with stress." },

  // Lymphatic and immune
  { id: "tonsil-r", name: "Right tonsil", systems: ["lymphatic"], region: "Immune organs", text: "Tonsils sit on each side of the back of the throat. They are part of the immune system and trap germs that come in through the mouth and nose." },
  { id: "tonsil-l", name: "Left tonsil", systems: ["lymphatic"], region: "Immune organs", text: "Tonsils sit on each side of the back of the throat. They are part of the immune system and trap germs that come in through the mouth and nose." },
  { id: "spleen", name: "Spleen", systems: ["lymphatic"], region: "Immune organs", text: "A fist-sized organ on the left side of the belly, behind the stomach. It filters old red blood cells out of the blood and stores white blood cells that fight germs." },
  { id: "thoracic-duct", name: "Thoracic duct", systems: ["lymphatic"], region: "Lymph vessels", text: "The body's biggest lymph vessel. It collects lymph, a clear fluid, from most of the body and empties it back into the bloodstream near the left collarbone." },
  { id: "nodes-cervical-r", name: "Right neck lymph nodes", systems: ["lymphatic"], region: "Lymph nodes", text: "Small bean-shaped filters in the neck. Lymph nodes trap germs and hold white blood cells that fight them, which is why the ones in your neck can swell when you are sick." },
  { id: "nodes-cervical-l", name: "Left neck lymph nodes", systems: ["lymphatic"], region: "Lymph nodes", text: "Small bean-shaped filters in the neck. Lymph nodes trap germs and hold white blood cells that fight them, which is why the ones in your neck can swell when you are sick." },
  { id: "nodes-axillary-r", name: "Right armpit lymph nodes", systems: ["lymphatic"], region: "Lymph nodes", text: "A cluster of lymph nodes in the armpit that filters the fluid draining from the arm, chest, and shoulder." },
  { id: "nodes-axillary-l", name: "Left armpit lymph nodes", systems: ["lymphatic"], region: "Lymph nodes", text: "A cluster of lymph nodes in the armpit that filters the fluid draining from the arm, chest, and shoulder." },
  { id: "nodes-inguinal-r", name: "Right groin lymph nodes", systems: ["lymphatic"], region: "Lymph nodes", text: "A cluster of lymph nodes in the groin that filters the fluid draining from the leg and the lower belly." },
  { id: "nodes-inguinal-l", name: "Left groin lymph nodes", systems: ["lymphatic"], region: "Lymph nodes", text: "A cluster of lymph nodes in the groin that filters the fluid draining from the leg and the lower belly." }
];

/* ---------- MUSCLES (the larger ones visible from the front) ---------- */
const MUSCLES = [];
(function () {
  function add(id, name, region, text) { MUSCLES.push({ id, name, region, text, systems: ["muscular"], kind: "muscle" }); }
  function pair(base, name, region, text) { add(base + "-r", "Right " + name.toLowerCase(), region, text); add(base + "-l", "Left " + name.toLowerCase(), region, text); }
  const H = "Head and neck", S = "Shoulder and chest", B = "Belly", A = "Arm", T = "Hip and thigh", L = "Lower leg";
  pair("masseter", "Masseter", H, "A strong muscle on the side of the jaw that closes the mouth for chewing. For its size it is one of the strongest muscles in the body.");
  pair("orbicularis-oculi", "Orbicularis oculi", H, "A ring-shaped muscle around the eye that closes the eyelids when you blink or squint.");
  add("orbicularis-oris", "Orbicularis oris", H, "A ring-shaped muscle around the mouth that closes and purses the lips, as when you whistle or kiss.");
  pair("scm", "Sternocleidomastoid", H, "The strap-like muscle on the side of the neck that turns and tilts the head. Its long name comes from where it attaches: the sternum, the clavicle, and the mastoid bone behind the ear.");
  pair("trapezius", "Trapezius (upper part)", S, "A large, flat, triangle-shaped muscle across the upper back and neck. The upper part, shown here, lifts the shoulders when you shrug.");
  pair("deltoid", "Deltoid", S, "The rounded muscle that caps the shoulder. It lifts the arm out to the side, forward, and back. It is a common place for vaccine injections.");
  pair("pectoralis", "Pectoralis major", S, "The big fan-shaped muscle of the upper chest. It pulls the arm across the body and turns it inward, as when you push or throw.");
  pair("serratus", "Serratus anterior", S, "A muscle on the side of the rib cage with finger-like slips that look like the teeth of a saw. It holds the shoulder blade against the ribs and helps push the arm forward, and it is sometimes called the 'boxer's muscle'.");
  pair("rectus-abdominis", "Rectus abdominis", B, "The long muscle down the front of the belly, often called the 'abs'. It bends the body forward and helps hold the organs in. The 'six-pack' look comes from bands of tendon that divide it into sections.");
  pair("external-oblique", "External oblique", B, "The largest and outermost of the muscles on the side of the belly. It twists the body and bends it sideways, and it helps squeeze the belly during coughing and breathing out.");
  pair("biceps", "Biceps brachii", A, "The muscle on the front of the upper arm. It bends the elbow and also turns the forearm so the palm faces up. 'Biceps' means 'two heads'.");
  pair("brachioradialis", "Brachioradialis", A, "A muscle on the thumb side of the forearm that helps bend the elbow, especially when the hand is held as if for a handshake.");
  pair("forearm-flexors", "Forearm flexor muscles", A, "A group of muscles on the front of the forearm that bend the wrist and the fingers. Their long tendons pull on the finger bones, like strings on a puppet.");
  pair("sartorius", "Sartorius", T, "The longest muscle in the body. It is a thin strap that runs diagonally across the thigh, and it helps you sit cross-legged. Its name comes from the Latin word for 'tailor'.");
  pair("rectus-femoris", "Rectus femoris", T, "One of the four quadriceps muscles on the front of the thigh. It straightens the knee and also bends the hip.");
  pair("vastus-lateralis", "Vastus lateralis", T, "The largest of the four quadriceps muscles, on the outer front of the thigh. It straightens the knee.");
  pair("vastus-medialis", "Vastus medialis", T, "The quadriceps muscle on the inner front of the thigh, with a teardrop-shaped bulge just above the knee. It helps straighten the knee and keeps the kneecap on track.");
  pair("adductors", "Adductor muscles", T, "A group of muscles on the inner thigh that pull the leg back toward the middle of the body, as when you squeeze your knees together. The gracilis belongs to this group.");
  pair("tibialis-anterior", "Tibialis anterior", L, "The muscle beside the shinbone that lifts the front of the foot up toward the shin, so your toes clear the ground when you walk.");
  pair("gastrocnemius", "Gastrocnemius (calf muscle)", L, "The main calf muscle, with two heads. It pushes the foot down when you walk, run, or jump. It joins the Achilles tendon, the thickest tendon in the body.");
})();

/* ---------- SKIN, HAIR, AND NAILS ---------- */
const SKIN_PARTS = [
  { id: "skin", name: "Skin", region: "The whole body", text: "The body's largest organ. In an adult it covers about 1.5 to 2 square metres. It keeps water in and germs out, helps control body temperature, and holds the sense of touch." },
  { id: "scalp-hair", name: "Scalp hair", region: "Hair and nails", text: "The hair on the head. A person has about 100,000 hairs on the scalp, and each one grows about 1 centimetre a month." },
  { id: "fingernails-r", name: "Right fingernails", region: "Hair and nails", text: "Nails are made of keratin, the same tough protein as hair. They protect the fingertips and help you pick up small things. Fingernails grow about 3 millimetres a month." },
  { id: "fingernails-l", name: "Left fingernails", region: "Hair and nails", text: "Nails are made of keratin, the same tough protein as hair. They protect the fingertips and help you pick up small things. Fingernails grow about 3 millimetres a month." },
  { id: "toenails-r", name: "Right toenails", region: "Hair and nails", text: "Toenails protect the tips of the toes. They grow more slowly than fingernails, at about 1 millimetre a month." },
  { id: "toenails-l", name: "Left toenails", region: "Hair and nails", text: "Toenails protect the tips of the toes. They grow more slowly than fingernails, at about 1 millimetre a month." },
  { id: "epidermis", name: "Epidermis (outer layer)", region: "Skin layers (magnified)", text: "The thin outer layer of skin. New cells form at its base and slowly rise to the surface, where they die, flatten, and flake off. It holds melanin, the pigment that gives skin its colour and shields it from sunlight." },
  { id: "dermis", name: "Dermis (middle layer)", region: "Skin layers (magnified)", text: "The thick middle layer. It holds blood vessels, nerves, hair roots, and glands, and its tough fibres of collagen give skin its strength and stretch." },
  { id: "hypodermis", name: "Hypodermis (fat layer)", region: "Skin layers (magnified)", text: "The deepest layer, made mostly of fat. It cushions the body, stores energy, and helps keep heat in." },
  { id: "hair", name: "Hair and hair follicle", region: "Skin layers (magnified)", text: "A hair grows from a follicle, a pocket in the dermis. The part you can see is dead keratin. A tiny muscle attached to each follicle can pull the hair upright, which is what causes goosebumps." },
  { id: "sebaceous-gland", name: "Sebaceous (oil) gland", region: "Skin layers (magnified)", text: "A gland beside a hair follicle that makes sebum, an oil that waterproofs and softens the skin and hair." },
  { id: "sweat-gland", name: "Sweat gland", region: "Skin layers (magnified)", text: "A coiled tube in the dermis that sends sweat up to the surface through a tiny pore. As the sweat evaporates, it cools the body down." },
  { id: "touch-receptor", name: "Touch receptor (nerve ending)", region: "Skin layers (magnified)", text: "A nerve ending in the skin that detects touch, pressure, heat, cold, or pain and sends the message to the brain." }
].map(p => Object.assign({ systems: ["integumentary"], kind: "skin" }, p));

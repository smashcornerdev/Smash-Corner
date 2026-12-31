import type { Metadata } from "next";
import { PageTop } from "@/components/ui";

export const metadata: Metadata = { title: "House Rules", description: "Smash Corner QC tennis and pickleball court house rules.", alternates: { canonical: "/policy" } };

/* Court House Rules (spec §17, v7.55): the client's document, without its signature fields */
const SECTIONS: { title: string; intro?: string[]; items?: string[]; note?: string }[] = [
  { title: "1.0 General Rules", items: [
    "Reserve courts in advance. Walk-In play is allowed only on unreserved courts.",
    "Play ends promptly at the scheduled time so the next group can start on time.",
    "Be courteous, respect other players, and use polite language at all times.",
    "Smoking, vaping, alcohol, and illegal substances are not permitted on or near the courts.",
    "Pets are not allowed in the court area, except service animals.",
  ], },
  { title: "2.0 Court Reservations and Time Limits", items: [
    "A court play is limited to 1 hour.",
    "Players must check in before using a reserved court.",
    "Repeated no-shows may result in loss of booking privileges.",
    "Court time must not be sold or sublet. Lessons and clinics require prior approval from management.",
  ], },
  { title: "3.0 Attire and Equipment", items: [
    "Wear non-marking tennis or court shoes. Running shoes with heavy treads, cleats, and street shoes are not allowed.",
    "Appropriate sports attire is required. Shirts must be worn at all times.",
    "Use only tennis balls on tennis courts and pickleballs on pickleball courts.",
    "Keep bags, bottles, and equipment off the playing surface and behind the baseline or fence.",
    "Only water or sports drinks are allowed on court. Glass containers are prohibited.",
  ], },
  { title: "4.0 Tennis Court Rules", items: [
    "Allow play to finish before crossing behind or between courts. Wait until the point ends.",
    "Return stray balls promptly and politely. Call \"ball on court\" to stop play if needed.",
    "Make line calls honestly: if the ball is in doubt, it is good for your opponent.",
    "Keep noise to a reasonable level during points.",
    "Do not hit tennis balls against fences, walls, or nets.",
    "Do not drag or lean on nets. Report damage to staff.",
  ], },
  { title: "5.0 Pickleball Court Rules", items: [
    "Use only approved pickleball paddles and outdoor or indoor balls suited to the surface.",
    "Call the score before each serve and stay out of the non-volley zone unless the ball has bounced.",
    "Keep play and conversations at a considerate volume, especially during peak hours.",
    "Do not set up or move portable nets without permission.",
  ], },
  { title: "6.0 Safety", items: [
    "Warm up and stay hydrated. Stop play if you feel unwell.",
    "Stop play when the surface is wet or slippery.",
    "Report injuries, hazards, or damaged equipment to staff immediately.",
    "Keep walkways, gates, and emergency exits clear.",
    "Children under 12 who will play must be supervised by an adult at all times. Children who are not playing should stay out of the courts.",
  ], },
  { title: "7.0 Care of Facilities", items: [
    "Put trash and used balls in the proper bins.",
    "Close gates after entering or leaving.",
    "Turn off lights if you are the last to leave, when applicable.",
    "Players are responsible for any damage they cause.",
  ], },
  { title: "8.0 Equipment Rentals", items: [
    "Rackets, paddles, and balls are available for rent at the front desk, subject to availability.",
    "Renters must present a valid ID, which will be held until the equipment is returned.",
    "Rental fees are payable before use. Rates are posted at the website and front desk.",
    "Equipment must be returned immediately after play, in the same condition it was issued.",
    "Renters are responsible for lost, damaged, or broken equipment and will be charged the replacement or repair cost.",
    "Rented equipment may be used only on the courts and may not be taken out of the facility.",
  ], },
  { title: "9.0 Private Events, Tournaments and Other Celebrations", items: [
    "Courts may be reserved for private events, tournaments, and celebrations only with prior written approval from management.",
    "Requests must be submitted at least 7 days before the event, stating the date, time, number of guests, and the courts needed.",
    "An event deposit and applicable fees must be paid to confirm the booking. Rates are available from management.",
    "The organizer is responsible for the conduct of all participants and guests and must ensure that these House Rules are followed.",
    "Decorations, banners, sound systems, and food and beverage setups require advance approval and must not damage the courts, nets, or fences.",
    "Events must end at the approved time. The organizer must leave the area clean and clear of trash and decorations.",
    "Management may cancel, reschedule, or limit an event in the event of bad weather or unsafe conditions, or if these rules are violated.",
  ], },
  { title: "10.0 Liability", items: [
    "All players, guests, and spectators use the courts and facilities at their own risk.",
    "Tennis and pickleball involve a risk of injury. By playing, participants accept this risk and confirm that they are physically fit to play.",
    "The facility, its management, and its staff are not liable for any injury, accident, illness, or death arising from the use of the courts, except where required by law.",
    "The facility is not responsible for lost, stolen, or damaged personal belongings. Please keep valuables with you.",
    "Players are liable for any damage to property or injury to others caused by their negligence or misconduct.",
    "Parents or guardians are responsible for their children and for any liability arising from their actions.",
    "Organizers of private events and tournaments are responsible for the safety and conduct of their participants and guests.",
  ], },
  { title: "11.0 Enforcement", intro: [
    "Staff may ask any player who breaks these rules to leave the court. Repeated or serious violations may lead to a warning, suspension of court privileges, or removal of membership.",
    "Please direct questions or concerns to the facility staff. Management reserves the right to modify, reschedule or cancel reservations in the event of bad weather, calamity or any conditions deemed unsafe to play.",
  ], },
  { title: "12.0 Player Waiver and Acknowledgment", intro: [
    "I confirm that I have read, understood, and agree to follow the House Rules of Smash Corner QC. I further acknowledge and agree that:",
  ], items: [
    "I am physically fit to play tennis or pickleball and voluntarily participate at my own risk.",
    "I understand that these sports carry a risk of injury, and I accept full responsibility for any injury, loss, or damage that I may suffer while using the facility, except where the law provides otherwise.",
    "I release the facility, its management, and its staff from liability arising from my use of the courts, equipment, and premises.",
    "I will be responsible for any damage or injury caused by my negligence or misconduct, including that of any minor under my care.",
    "I understand that violation of the House Rules may result in a warning, suspension of court privileges, or removal from the premises.",
  ], note: "For players under 18 years old, a parent or legal guardian must also agree.", },
];

export default function PolicyPage() {
  return (
    <>
      <PageTop eyebrow="House Rules" title="Tennis and Pickleball Court House Rules" lead="Please read before playing. These rules keep our courts safe, fair, and enjoyable for everyone." />
      <section className="sec wrap" style={{ paddingTop: 12, maxWidth: 820 }}>
        <div className="rules-card">
        {SECTIONS.map((s) => (
          <div key={s.title}>
            <h3 style={{ marginTop: 28 }}>{s.title}</h3>
            {s.intro?.map((p) => <p className="muted" key={p} style={{ marginTop: 12 }}>{p}</p>)}
            {s.items ? (
              <ul className="muted" style={{ display: "flex", flexDirection: "column", gap: 8, paddingLeft: 22, marginTop: 12, listStyle: "disc" }}>
                {s.items.map((i) => <li key={i}>{i}</li>)}
              </ul>
            ) : null}
            {s.note ? <p className="muted" style={{ marginTop: 12 }}>{s.note}</p> : null}
          </div>
        ))}
        </div>
      </section>
    </>
  );
}

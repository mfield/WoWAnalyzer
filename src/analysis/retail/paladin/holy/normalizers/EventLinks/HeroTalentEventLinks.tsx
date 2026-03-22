import SPELLS from 'common/SPELLS';
import TALENTS from 'common/TALENTS/paladin';
import { EventLink } from 'parser/core/EventLinkNormalizer';
import { EventType, HasRelatedEvent } from 'parser/core/Events';
import {
  AURORA_DIVINE_PURPOSE,
  BLESSED_ASSURANCE,
  HOLY_SHOCK_SOURCE,
  LIGHT_OF_DAWN_SOURCE,
  MED_BUFFER_MS,
  SECOND_SUNRISE,
  SHORT_BUFFER_MS,
} from './EventLinkConstants';

const HERALD_OF_THE_SUN_EVENT_LINKS: EventLink[] = [
  // Attribute Divine Purpose proc to Aurora
  {
    linkRelation: AURORA_DIVINE_PURPOSE,
    linkingEventId: SPELLS.DIVINE_PURPOSE_BUFF.id,
    linkingEventType: [EventType.ApplyBuff, EventType.RefreshBuff],
    referencedEventId: [TALENTS.HOLY_PRISM_TALENT.id, TALENTS.DIVINE_TOLL_TALENT.id],
    referencedEventType: EventType.Cast,
    maximumLinks: 1,
    forwardBufferMs: SHORT_BUFFER_MS,
    anyTarget: true,
    isActive(c) {
      return (
        c.hasTalent(TALENTS.AURORA_TALENT) && c.hasTalent(TALENTS.DIVINE_PURPOSE_SHARED_TALENT)
      );
    },
  },
  // Link repeated Holy Shock hits back to the original cast.
  {
    linkRelation: SECOND_SUNRISE,
    reverseLinkRelation: SECOND_SUNRISE,
    linkingEventId: TALENTS.HOLY_SHOCK_TALENT.id,
    linkingEventType: EventType.Cast,
    referencedEventId: [SPELLS.HOLY_SHOCK_HEAL.id, SPELLS.HOLY_SHOCK_DAMAGE.id],
    referencedEventType: [EventType.Heal, EventType.Damage],
    maximumLinks: 1,
    forwardBufferMs: MED_BUFFER_MS,
    anyTarget: true,
    isActive(c) {
      return c.hasTalent(TALENTS.SECOND_SUNRISE_TALENT);
    },
    additionalCondition(_, referencedEvent) {
      return (
        !HasRelatedEvent(referencedEvent, HOLY_SHOCK_SOURCE) &&
        !HasRelatedEvent(referencedEvent, SECOND_SUNRISE)
      );
    },
  },
  // Link repeated Light of Dawn heals back to the original cast.
  {
    linkRelation: SECOND_SUNRISE,
    reverseLinkRelation: SECOND_SUNRISE,
    linkingEventId: TALENTS.LIGHT_OF_DAWN_TALENT.id,
    linkingEventType: EventType.Cast,
    referencedEventId: SPELLS.LIGHT_OF_DAWN_HEAL.id,
    referencedEventType: EventType.Heal,
    maximumLinks: 5,
    forwardBufferMs: MED_BUFFER_MS,
    anyTarget: true,
    isActive(c) {
      return c.hasTalent(TALENTS.SECOND_SUNRISE_TALENT);
    },
    additionalCondition(_, referencedEvent) {
      return (
        !HasRelatedEvent(referencedEvent, LIGHT_OF_DAWN_SOURCE) &&
        !HasRelatedEvent(referencedEvent, SECOND_SUNRISE)
      );
    },
  },
];

const LIGHTSMITH_EVENT_LINKS: EventLink[] = [
  // Attribute Blessed Assurance buff removal to Crusader Strike
  {
    linkRelation: BLESSED_ASSURANCE,
    linkingEventId: SPELLS.BLESSED_ASSURANCE_BUFF.id,
    linkingEventType: EventType.RemoveBuff,
    referencedEventId: SPELLS.CRUSADER_STRIKE_HOLY.id,
    referencedEventType: EventType.Damage,
    maximumLinks: 1,
    forwardBufferMs: SHORT_BUFFER_MS,
    anyTarget: true,
    isActive(c) {
      return c.hasTalent(TALENTS.BLESSED_ASSURANCE_TALENT);
    },
  },
];

export const HERO_TALENT_EVENT_LINKS: EventLink[] = [
  ...HERALD_OF_THE_SUN_EVENT_LINKS,
  ...LIGHTSMITH_EVENT_LINKS,
];

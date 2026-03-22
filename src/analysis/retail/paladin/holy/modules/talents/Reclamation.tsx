import { formatNumber } from 'common/format';
import SPELLS from 'common/SPELLS';
import TALENTS, { TALENTS_PALADIN } from 'common/TALENTS/paladin';
import { SpellLink } from 'interface';
import Analyzer, { SELECTED_PLAYER, Options } from 'parser/core/Analyzer';
import { calculateEffectiveDamage, calculateEffectiveHealing } from 'parser/core/EventCalculateLib';
import Events, { DamageEvent, HealEvent, ResourceChangeEvent } from 'parser/core/Events';
import ItemDamageDone from 'parser/ui/ItemDamageDone';
import ItemHealingDone from 'parser/ui/ItemHealingDone';
import ItemManaGained from 'parser/ui/ItemManaGained';
import Statistic from 'parser/ui/Statistic';
import STATISTIC_CATEGORY from 'parser/ui/STATISTIC_CATEGORY';
import TalentSpellText from 'parser/ui/TalentSpellText';
import { RECLAMATION_MAX_INCREASE } from '../../constants';

class Reclamation extends Analyzer {
  healing = 0;
  manaGained = 0;
  damageDone = 0;

  private isAvengingCrusaderCrusaderStrike(spellId: number, timestamp: number) {
    return (
      spellId === SPELLS.CRUSADER_STRIKE_HOLY.id &&
      this.selectedCombatant.hasTalent(TALENTS.AVENGING_CRUSADER_TALENT) &&
      this.selectedCombatant.hasBuff(SPELLS.AVENGING_CRUSADER.id, timestamp)
    );
  }

  constructor(options: Options) {
    super(options);

    this.active = this.selectedCombatant.hasTalent(TALENTS.RECLAMATION_TALENT);

    this.addEventListener(Events.heal.spell(SPELLS.HOLY_SHOCK_HEAL).by(SELECTED_PLAYER), this.heal);
    this.addEventListener(
      Events.damage.spell(SPELLS.HOLY_SHOCK_DAMAGE).by(SELECTED_PLAYER),
      this.damage,
    );
    this.addEventListener(
      Events.resourcechange.spell(SPELLS.RECLAMATION_CAST).by(SELECTED_PLAYER),
      this.mana,
    );
  }

  heal(event: HealEvent) {
    const ratio =
      (1 - (event.hitPoints - event.amount) / event.maxHitPoints) * RECLAMATION_MAX_INCREASE;
    const effectiveHealingBoost = calculateEffectiveHealing(event, ratio);
    this.healing += effectiveHealingBoost;
  }

  damage(event: DamageEvent) {
    if (
      event.ability.guid === SPELLS.CRUSADER_STRIKE_HOLY.id &&
      !this.isAvengingCrusaderCrusaderStrike(event.ability.guid, event.timestamp)
    ) {
      return;
    }
    if (!event.hitPoints || !event.maxHitPoints) {
      return;
    }

    const ratio =
      (1 - (event.hitPoints + event.amount) / event.maxHitPoints) * RECLAMATION_MAX_INCREASE;
    this.damageDone += calculateEffectiveDamage(event, ratio);
  }

  mana(event: ResourceChangeEvent) {
    this.manaGained += event.resourceChange;
  }

  statistic() {
    return (
      <Statistic
        category={STATISTIC_CATEGORY.TALENTS}
        size="flexible"
        tooltip={
          <>
            <div>Healing Done: {formatNumber(this.healing)}</div>
            <div>Damage Done: {formatNumber(this.damageDone)}</div>
            <div>
              Mana from <SpellLink spell={TALENTS_PALADIN.HOLY_SHOCK_TALENT} />:{' '}
              {formatNumber(this.manaGained)}
            </div>
          </>
        }
      >
        <TalentSpellText talent={TALENTS_PALADIN.RECLAMATION_TALENT}>
          <div>
            <ItemHealingDone amount={this.healing} />
          </div>
          <div>
            <ItemDamageDone amount={this.damageDone} />
          </div>
          <div>
            <ItemManaGained amount={this.manaGained} useAbbrev customLabel="mana" />
          </div>
        </TalentSpellText>
      </Statistic>
    );
  }
}
export default Reclamation;

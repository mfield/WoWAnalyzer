import SPELLS from 'common/SPELLS';
import TALENTS from 'common/TALENTS/paladin';
import Analyzer, { Options, SELECTED_PLAYER } from 'parser/core/Analyzer';
import Events, { DamageEvent, GetRelatedEvent, HealEvent } from 'parser/core/Events';
import ItemDamageDone from 'parser/ui/ItemDamageDone';
import ItemHealingDone from 'parser/ui/ItemHealingDone';
import Statistic from 'parser/ui/Statistic';
import STATISTIC_CATEGORY from 'parser/ui/STATISTIC_CATEGORY';
import STATISTIC_ORDER from 'parser/ui/STATISTIC_ORDER';
import TalentSpellText from 'parser/ui/TalentSpellText';
import { SECOND_SUNRISE } from '../../../normalizers/EventLinks/EventLinkConstants';

class SecondSunrise extends Analyzer {
  healingDone = 0;
  overhealing = 0;
  damageDone = 0;

  constructor(args: Options) {
    super(args);
    this.active = this.selectedCombatant.hasTalent(TALENTS.SECOND_SUNRISE_TALENT);

    this.addEventListener(
      Events.heal.by(SELECTED_PLAYER).spell(SPELLS.HOLY_SHOCK_HEAL),
      this.onHeal,
    );
    this.addEventListener(
      Events.heal.by(SELECTED_PLAYER).spell(SPELLS.LIGHT_OF_DAWN_HEAL),
      this.onHeal,
    );
    this.addEventListener(
      Events.damage.by(SELECTED_PLAYER).spell(SPELLS.HOLY_SHOCK_DAMAGE),
      this.onDamage,
    );
  }

  onHeal(event: HealEvent) {
    if (!GetRelatedEvent(event, SECOND_SUNRISE)) {
      return;
    }
    this.healingDone += event.amount + (event.absorb || 0);
    this.overhealing += event.overheal || 0;
  }

  onDamage(event: DamageEvent) {
    if (!GetRelatedEvent(event, SECOND_SUNRISE)) {
      return;
    }
    this.damageDone += event.amount;
  }

  // WCL Pin:
  // 2$Separate$#244F4B$healing|damage$-1$0.0.0.Any$0.0.0.Any$true$0.0.0.Any$true$25914$or$casts$-1$0.0.0.Any$0.0.0.Any$true$0.0.0.Any$true$375576$or$casts$-1$0.0.0.Any$0.0.0.Any$true$0.0.0.Any$true$20473$0

  statistic() {
    return (
      <Statistic
        position={STATISTIC_ORDER.CORE(12)}
        size="flexible"
        category={STATISTIC_CATEGORY.HERO_TALENTS}
        tooltip={<>Overhealing: {this.overhealing}</>}
      >
        <TalentSpellText talent={TALENTS.SECOND_SUNRISE_TALENT}>
          <div>
            <ItemHealingDone amount={this.healingDone} />
          </div>
          {this.damageDone && (
            <>
              <div>
                <ItemDamageDone amount={this.damageDone} />
              </div>
            </>
          )}
        </TalentSpellText>
      </Statistic>
    );
  }
}

export default SecondSunrise;

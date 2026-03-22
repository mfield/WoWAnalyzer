import TALENTS from 'common/TALENTS/paladin';
import Analyzer, { Options, SELECTED_PLAYER } from 'parser/core/Analyzer';
import SPELLS from 'common/SPELLS';
import Events, { DamageEvent, HealEvent } from 'parser/core/Events';
import ItemDamageDone from 'parser/ui/ItemDamageDone';
import ItemHealingDone from 'parser/ui/ItemHealingDone';
import Statistic from 'parser/ui/Statistic';
import STATISTIC_CATEGORY from 'parser/ui/STATISTIC_CATEGORY';
import STATISTIC_ORDER from 'parser/ui/STATISTIC_ORDER';
import TalentSpellText from 'parser/ui/TalentSpellText';
import { formatNumber } from 'common/format';
import {
  calculateEffectiveDamage,
  calculateEffectiveHealing,
  calculateOverhealing,
} from 'parser/core/EventCalculateLib';
import { BLESSING_OF_ANSHE_INCREASE } from '../../../constants';

class BlessingOfAnshe extends Analyzer {
  healingDone = 0;
  overhealing = 0;
  damageDone = 0;

  constructor(args: Options) {
    super(args);
    this.active = this.selectedCombatant.hasTalent(TALENTS.BLESSING_OF_ANSHE_TALENT);

    this.addEventListener(
      Events.heal.by(SELECTED_PLAYER).spell(SPELLS.HOLY_SHOCK_HEAL),
      this.onHeal,
    );
    this.addEventListener(
      Events.damage.by(SELECTED_PLAYER).spell(SPELLS.HOLY_SHOCK_DAMAGE),
      this.onDamage,
    );
  }

  onHeal(event: HealEvent) {
    this.healingDone += calculateEffectiveHealing(event, BLESSING_OF_ANSHE_INCREASE);
    this.overhealing += calculateOverhealing(event, BLESSING_OF_ANSHE_INCREASE);
  }

  onDamage(event: DamageEvent) {
    this.damageDone += calculateEffectiveDamage(event, BLESSING_OF_ANSHE_INCREASE);
  }

  statistic() {
    return (
      <Statistic
        position={STATISTIC_ORDER.CORE(7)}
        size="flexible"
        category={STATISTIC_CATEGORY.HERO_TALENTS}
        tooltip={
          <>
            Effective Healing: {formatNumber(this.healingDone)} <br />
            Overhealing: {formatNumber(this.overhealing)} <br />
            Effective Damage: {formatNumber(this.damageDone)}
          </>
        }
      >
        <TalentSpellText talent={TALENTS.BLESSING_OF_ANSHE_TALENT}>
          <div>
            <ItemHealingDone amount={this.healingDone} />
          </div>
          {this.damageDone > 0 && (
            <div>
              <ItemDamageDone amount={this.damageDone} />
            </div>
          )}
        </TalentSpellText>
      </Statistic>
    );
  }
}

export default BlessingOfAnshe;

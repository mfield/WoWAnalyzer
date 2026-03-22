import { formatNumber } from 'common/format';
import SPELLS from 'common/SPELLS';
import TALENTS from 'common/TALENTS/paladin';
import { SpellLink } from 'interface';
import Analyzer, { Options, SELECTED_PLAYER } from 'parser/core/Analyzer';
import { calculateEffectiveHealing, calculateOverhealing } from 'parser/core/EventCalculateLib';
import Events, { HealEvent } from 'parser/core/Events';
import StatTracker from 'parser/shared/modules/StatTracker';
import ItemHealingDone from 'parser/ui/ItemHealingDone';
import Statistic from 'parser/ui/Statistic';
import STATISTIC_CATEGORY from 'parser/ui/STATISTIC_CATEGORY';
import STATISTIC_ORDER from 'parser/ui/STATISTIC_ORDER';
import TalentSpellText from 'parser/ui/TalentSpellText';
import { UNENDING_LIGHT_INCREASE } from '../../constants';
import MasteryEffectiveness from '../features/MasteryEffectiveness';

class UnendingLight extends Analyzer {
  static dependencies = {
    masteryEffectiveness: MasteryEffectiveness,
    statTracker: StatTracker,
  };

  protected masteryEffectiveness!: MasteryEffectiveness;
  protected statTracker!: StatTracker;

  healingGained = 0;
  overhealingGained = 0;

  constructor(options: Options) {
    super(options);

    this.active = this.selectedCombatant.hasTalent(TALENTS.UNENDING_LIGHT_TALENT);

    this.addEventListener(
      Events.heal.by(SELECTED_PLAYER).spell(SPELLS.LIGHT_OF_DAWN_HEAL),
      this.onLightOfDawnHeal,
    );
  }

  onLightOfDawnHeal(event: HealEvent) {
    const distance = this.masteryEffectiveness.getPlayerDistance(event);
    const masteryEffectiveness = MasteryEffectiveness.calculateMasteryEffectiveness(distance);
    const masteryBonus = this.statTracker.currentMasteryPercentage * masteryEffectiveness;
    if (masteryBonus <= 0) {
      return;
    }

    const relativeIncrease = (UNENDING_LIGHT_INCREASE * masteryBonus) / (1 + masteryBonus);
    this.healingGained += calculateEffectiveHealing(event, relativeIncrease);
    this.overhealingGained += calculateOverhealing(event, relativeIncrease);
  }

  statistic() {
    return (
      <Statistic
        category={STATISTIC_CATEGORY.TALENTS}
        size="flexible"
        position={STATISTIC_ORDER.OPTIONAL(73)}
        tooltip={
          <>
            <div>
              Effective healing from <SpellLink spell={TALENTS.UNENDING_LIGHT_TALENT} />:{' '}
              {formatNumber(this.healingGained)}
            </div>
            <div>Overhealing from Unending Light: {formatNumber(this.overhealingGained)}</div>
          </>
        }
      >
        <TalentSpellText talent={TALENTS.UNENDING_LIGHT_TALENT}>
          <ItemHealingDone amount={this.healingGained} />
        </TalentSpellText>
      </Statistic>
    );
  }
}

export default UnendingLight;

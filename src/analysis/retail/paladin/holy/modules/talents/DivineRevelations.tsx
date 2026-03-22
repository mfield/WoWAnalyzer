import { formatNumber } from 'common/format';
import SPELLS from 'common/SPELLS';
import TALENTS from 'common/TALENTS/paladin';
import RESOURCE_TYPES from 'game/RESOURCE_TYPES';
import { SpellLink } from 'interface';
import Analyzer, { Options, SELECTED_PLAYER } from 'parser/core/Analyzer';
import { calculateEffectiveHealing } from 'parser/core/EventCalculateLib';
import Events, { CastEvent, HealEvent, ResourceChangeEvent } from 'parser/core/Events';
import ItemHealingDone from 'parser/ui/ItemHealingDone';
import ItemManaGained from 'parser/ui/ItemManaGained';
import Statistic from 'parser/ui/Statistic';
import STATISTIC_CATEGORY from 'parser/ui/STATISTIC_CATEGORY';
import STATISTIC_ORDER from 'parser/ui/STATISTIC_ORDER';
import TalentSpellText from 'parser/ui/TalentSpellText';
import { DIVINE_REVELATIONS_INCREASE } from '../../constants';

class DivineRevelations extends Analyzer {
  pendingEmpoweredFlashOfLights = 0;
  healingGained = 0;
  manaGained = 0;
  manaWasted = 0;
  refunds = 0;

  constructor(options: Options) {
    super(options);

    this.active = this.selectedCombatant.hasTalent(TALENTS.DIVINE_REVELATIONS_TALENT);

    this.addEventListener(
      Events.cast.by(SELECTED_PLAYER).spell(SPELLS.FLASH_OF_LIGHT),
      this.onFlashOfLightCast,
    );
    this.addEventListener(
      Events.heal.by(SELECTED_PLAYER).spell(SPELLS.FLASH_OF_LIGHT),
      this.onFlashOfLightHeal,
    );
    this.addEventListener(
      Events.resourcechange.by(SELECTED_PLAYER).spell(SPELLS.DIVINE_REVELATIONS_ENERGIZE),
      this.onManaRefund,
    );
  }

  onFlashOfLightCast(event: CastEvent) {
    if (!this.selectedCombatant.hasBuff(SPELLS.INFUSION_OF_LIGHT.id)) {
      return;
    }

    this.pendingEmpoweredFlashOfLights += 1;
  }

  onFlashOfLightHeal(event: HealEvent) {
    if (this.pendingEmpoweredFlashOfLights === 0) {
      return;
    }

    this.pendingEmpoweredFlashOfLights -= 1;
    this.healingGained += calculateEffectiveHealing(event, DIVINE_REVELATIONS_INCREASE);
  }

  onManaRefund(event: ResourceChangeEvent) {
    if (event.resourceChangeType !== RESOURCE_TYPES.MANA.id) {
      return;
    }

    this.refunds += 1;
    this.manaGained += event.resourceChange - event.waste;
    this.manaWasted += event.waste;
  }

  statistic() {
    return (
      <Statistic
        category={STATISTIC_CATEGORY.TALENTS}
        size="flexible"
        position={STATISTIC_ORDER.OPTIONAL(72)}
        tooltip={
          <>
            <div>
              Effective healing from <SpellLink spell={SPELLS.FLASH_OF_LIGHT} />:{' '}
              {formatNumber(this.healingGained)}
            </div>
            <div>
              Mana gained from <SpellLink spell={TALENTS.DIVINE_REVELATIONS_TALENT} />:{' '}
              {formatNumber(this.manaGained)}
            </div>
            <div>Mana wasted to overcap: {formatNumber(this.manaWasted)}</div>
            <div>Judgment refunds: {this.refunds}</div>
          </>
        }
      >
        <TalentSpellText talent={TALENTS.DIVINE_REVELATIONS_TALENT}>
          <div>
            <ItemHealingDone amount={this.healingGained} />
          </div>
          <div>
            <ItemManaGained amount={this.manaGained} useAbbrev customLabel="mana" />
          </div>
        </TalentSpellText>
      </Statistic>
    );
  }
}

export default DivineRevelations;

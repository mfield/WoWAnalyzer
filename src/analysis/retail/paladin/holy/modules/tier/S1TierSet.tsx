import { PALADIN_MID1_ID } from 'common/ITEMS';
import { formatNumber } from 'common/format';
import SPELLS from 'common/SPELLS';
import Analyzer, { Options, SELECTED_PLAYER } from 'parser/core/Analyzer';
import { calculateEffectiveHealing } from 'parser/core/EventCalculateLib';
import Events, { BeaconHealEvent, HealEvent } from 'parser/core/Events';
import ItemHealingDone from 'parser/ui/ItemHealingDone';
import STATISTIC_CATEGORY from 'parser/ui/STATISTIC_CATEGORY';
import STATISTIC_ORDER from 'parser/ui/STATISTIC_ORDER';
import Statistic from 'parser/ui/Statistic';
import BoringItemSetValueText from 'parser/ui/BoringItemSetValueText';
import SpellLink from 'interface/SpellLink';
import { TIERS } from 'game/TIERS';
import BeaconTransferFactor from '../beacons/BeaconTransferFactor';
import {
  MID1_HOLY_SHOCK_BEACON_TRANSFER_INCREASE,
  MID1_HOLY_SHOCK_HEALING_INCREASE,
} from '../../constants';

class S1TierSet extends Analyzer {
  static dependencies = {
    beaconTransferFactor: BeaconTransferFactor,
  };

  protected beaconTransferFactor!: BeaconTransferFactor;

  twoPieceHealing = 0;
  fourPieceHealing = 0;
  holyShockBeaconTransfers = 0;
  hasFourPiece = false;

  constructor(options: Options) {
    super(options);
    this.active = this.selectedCombatant.has2PieceByTier(TIERS.MID1);
    this.hasFourPiece = this.selectedCombatant.has4PieceByTier(TIERS.MID1);
    if (!this.active) {
      return;
    }

    this.addEventListener(
      Events.heal.by(SELECTED_PLAYER).spell(SPELLS.HOLY_SHOCK_HEAL),
      this.onHolyShockHeal,
    );

    if (this.hasFourPiece) {
      this.addEventListener(Events.beacontransfer.by(SELECTED_PLAYER), this.onBeaconTransfer);
    }
  }

  onHolyShockHeal(event: HealEvent) {
    this.twoPieceHealing += calculateEffectiveHealing(event, MID1_HOLY_SHOCK_HEALING_INCREASE);
  }

  onBeaconTransfer(event: BeaconHealEvent) {
    if (event.originalHeal.ability.guid !== SPELLS.HOLY_SHOCK_HEAL.id) {
      return;
    }

    const baseTransferFactor = this.beaconTransferFactor.getFactor(event.originalHeal);
    if (baseTransferFactor <= 0) {
      return;
    }

    const actualTransfer = event.amount + (event.absorbed || 0);
    // The logged beacon heal includes both baseline transfer and the extra 4pc share,
    // so attribute only the tier portion by taking the 4pc slice of the combined factor.
    this.fourPieceHealing +=
      actualTransfer *
      (MID1_HOLY_SHOCK_BEACON_TRANSFER_INCREASE /
        (baseTransferFactor + MID1_HOLY_SHOCK_BEACON_TRANSFER_INCREASE));
    this.holyShockBeaconTransfers += 1;
  }

  statistic() {
    return (
      <Statistic
        position={STATISTIC_ORDER.CORE(1)}
        category={STATISTIC_CATEGORY.ITEMS}
        size="flexible"
        tooltip={
          <>
            <strong>2pc Healing: {formatNumber(this.twoPieceHealing)}</strong>
            <br />
            <SpellLink spell={SPELLS.HOLY_SHOCK_HEAL} /> gain from the set bonus.
            {this.hasFourPiece && (
              <>
                <br />
                <strong>4pc Healing: {formatNumber(this.fourPieceHealing)}</strong>
                <br />
                <SpellLink spell={SPELLS.BEACON_OF_LIGHT_CAST_AND_BUFF} /> transfers from{' '}
                <SpellLink spell={SPELLS.HOLY_SHOCK_HEAL} />: {this.holyShockBeaconTransfers}
              </>
            )}
          </>
        }
      >
        <BoringItemSetValueText setId={PALADIN_MID1_ID} title="Holy Paladin Season 1 Tier Set">
          2pc:
          <br />
          <ItemHealingDone amount={this.twoPieceHealing} />
          {this.hasFourPiece && (
            <>
              <hr />
              4pc:
              <br />
              <ItemHealingDone amount={this.fourPieceHealing} />
            </>
          )}
        </BoringItemSetValueText>
      </Statistic>
    );
  }
}

export default S1TierSet;

import Types "types/game";
import Common "types/common";
import GameMixin "mixins/game-api";
import Map "mo:core/Map";

actor {
  let players = Map.empty<Common.UserId, Types.PlayerState>();
  var nextBuildingIdValue : Common.BuildingId = 0;
  let nextBuildingId = { var value = nextBuildingIdValue };

  include GameMixin(players, nextBuildingId);
};

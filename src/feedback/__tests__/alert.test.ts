import { createAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { alertTimerDone } from "../alert";

const createPlayer = createAudioPlayer as jest.Mock;
const notification = Haptics.notificationAsync as jest.Mock;
const impact = Haptics.impactAsync as jest.Mock;

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
});
afterEach(() => jest.useRealTimers());

describe("alertTimerDone", () => {
  test("başarı titreşimi, iki darbe ve ses", async () => {
    const player = { play: jest.fn(), remove: jest.fn() };
    createPlayer.mockReturnValueOnce(player);
    await alertTimerDone();
    expect(notification).toHaveBeenCalledWith(Haptics.NotificationFeedbackType.Success);
    expect(impact).toHaveBeenCalledTimes(2);
    expect(player.play).toHaveBeenCalledTimes(1);
  });

  test("ses çalıcısı çalma bittikten sonra serbest bırakılır", async () => {
    const player = { play: jest.fn(), remove: jest.fn() };
    createPlayer.mockReturnValueOnce(player);
    await alertTimerDone();
    expect(player.remove).not.toHaveBeenCalled();
    jest.advanceTimersByTime(3000);
    expect(player.remove).toHaveBeenCalledTimes(1);
  });

  test("ses fırlatsa da titreşim verilir ve reject olmaz", async () => {
    createPlayer.mockImplementationOnce(() => {
      throw new Error("ses yok");
    });
    await expect(alertTimerDone()).resolves.toBeUndefined();
    expect(notification).toHaveBeenCalled();
    expect(impact).toHaveBeenCalledTimes(2);
  });

  test("titreşim reject etse de ses çalınır ve reject olmaz", async () => {
    notification.mockRejectedValueOnce(new Error("titreşim yok"));
    const player = { play: jest.fn(), remove: jest.fn() };
    createPlayer.mockReturnValueOnce(player);
    await expect(alertTimerDone()).resolves.toBeUndefined();
    expect(player.play).toHaveBeenCalled();
  });
});

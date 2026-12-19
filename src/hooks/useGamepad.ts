import { useEffect, useRef, useState } from 'react';
import { decodeDpadFromAxes } from '../utils/gamepadMath';

export interface GamepadActions {
  onPrevTab: () => void;
  onNextTab: () => void;
  onNewTab: () => void;
  onFocusSearch: () => void;
  onBack: () => void;
  onToggleBookmarks: () => void;
  onToggleKeyboard: () => void;
  onToggleDecky?: () => void;
  onReload: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleFullscreen: () => void;
  onMoveFocus: (direction: 'up' | 'down' | 'left' | 'right') => void;
  onConfirmFocus: () => void;
  onScroll?: (deltaY: number) => void;
}

export interface GamepadStatus {
  connected: boolean;
  name: string;
  mapping: string;
  buttonCount: number;
  axisCount: number;
  lastButtonLabel: string | null;
  pressedButtons: number[];
  axes: number[];
}

export const BUTTON_LABELS: Record<number, string> = {
  0: 'A',
  1: 'B',
  2: 'X',
  3: 'Y',
  4: 'LB / L1',
  5: 'RB / R1',
  6: 'LT / L2',
  7: 'RT / R2',
  8: 'View / Back',
  9: 'Menu / Start',
  10: 'L3',
  11: 'R3',
  12: 'D-Pad Up',
  13: 'D-Pad Down',
  14: 'D-Pad Left',
  15: 'D-Pad Right',
  16: 'Xbox / Guide',
};

const REPEAT_INITIAL_MS = 380;
const REPEAT_INTERVAL_MS = 115;

export function useGamepad(actions: GamepadActions): GamepadStatus {
  const actionsRef = useRef<GamepadActions>(actions);
  actionsRef.current = actions;

  const [status, setStatus] = useState<GamepadStatus>({
    connected: false,
    name: '',
    mapping: '',
    buttonCount: 0,
    axisCount: 0,
    lastButtonLabel: null,
    pressedButtons: [],
    axes: [],
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !('getGamepads' in navigator)) {
      return;
    }

    let prevButtons: boolean[] = [];
    let prevDpad = { up: false, down: false, left: false, right: false };
    let holdDir: 'up' | 'down' | 'left' | 'right' | null = null;
    let holdStart = 0;
    let lastRepeat = 0;
    let timerId: number | null = null;
    let clearLabelTimer: number | null = null;
    let lastDiagPush = 0;
    let lastPressedKey = '';

    const emitLabel = (label: string) => {
      setStatus((prev) => ({ ...prev, lastButtonLabel: label }));
      if (clearLabelTimer) window.clearTimeout(clearLabelTimer);
      clearLabelTimer = window.setTimeout(() => {
        setStatus((prev) => ({ ...prev, lastButtonLabel: null }));
      }, 1500);
    };

    const getButtonPressed = (btn: GamepadButton | undefined, index: number): boolean => {
      if (!btn) return false;
      // Lower analog threshold for LT / RT triggers on PC Xbox controllers
      const threshold = index === 6 || index === 7 ? 0.35 : 0.55;
      return btn.pressed || btn.value > threshold;
    };

    const poll = () => {
      const pads = navigator.getGamepads?.() ?? [];
      const pad = Array.from(pads).find((p): p is Gamepad => Boolean(p && p.connected));
      if (!pad) return;

      const pressedNow = pad.buttons.map((b, i) => getButtonPressed(b, i));
      const justPressed = (index: number) => Boolean(pressedNow[index] && !prevButtons[index]);
      const axes = Array.from(pad.axes ?? []);
      const mapping = pad.mapping || 'non-standard';
      const act = actionsRef.current;

      // Combine digital D-Pad buttons + POV hat / non-standard axes + Left Stick
      const axisDpad = decodeDpadFromAxes(axes, mapping);
      const axX = axes[0] ?? 0;
      const axY = axes[1] ?? 0;
      const dpadNow = {
        up: Boolean(pressedNow[12] || axisDpad.up || axY < -0.58),
        down: Boolean(pressedNow[13] || axisDpad.down || axY > 0.58),
        left: Boolean(pressedNow[14] || axisDpad.left || axX < -0.58),
        right: Boolean(pressedNow[15] || axisDpad.right || axX > 0.58),
      };

      // Face, bumper, trigger, system, and stick-click actions
      if (justPressed(0)) {
        emitLabel(BUTTON_LABELS[0]);
        act.onConfirmFocus();
      } else if (justPressed(1)) {
        emitLabel(BUTTON_LABELS[1]);
        act.onBack();
      } else if (justPressed(2)) {
        emitLabel(BUTTON_LABELS[2]);
        act.onNewTab();
      } else if (justPressed(3)) {
        emitLabel(BUTTON_LABELS[3]);
        act.onFocusSearch();
      } else if (justPressed(4)) {
        emitLabel(BUTTON_LABELS[4]);
        act.onPrevTab();
      } else if (justPressed(5)) {
        emitLabel(BUTTON_LABELS[5]);
        act.onNextTab();
      } else if (justPressed(6)) {
        emitLabel(BUTTON_LABELS[6]);
        act.onZoomOut();
      } else if (justPressed(7)) {
        emitLabel(BUTTON_LABELS[7]);
        act.onZoomIn();
      } else if (justPressed(8)) {
        emitLabel(BUTTON_LABELS[8]);
        act.onToggleKeyboard();
      } else if (justPressed(9)) {
        emitLabel(BUTTON_LABELS[9]);
        act.onToggleBookmarks();
      } else if (justPressed(10)) {
        emitLabel(BUTTON_LABELS[10]);
        act.onToggleFullscreen();
      } else if (justPressed(11)) {
        emitLabel(BUTTON_LABELS[11]);
        act.onReload();
      } else if (justPressed(16)) {
        emitLabel(BUTTON_LABELS[16]);
        act.onToggleDecky?.();
      }

      // Report any extra vendor buttons (17+) inside the tester so user sees them register
      for (let i = 17; i < pressedNow.length; i++) {
        if (justPressed(i)) {
          emitLabel(`Button ${i}`);
        }
      }

      // Smooth D-Pad & Left Stick navigation with hold-to-repeat
      const now = performance.now();
      const activeDir: 'up' | 'down' | 'left' | 'right' | null = dpadNow.up
        ? 'up'
        : dpadNow.down
          ? 'down'
          : dpadNow.left
            ? 'left'
            : dpadNow.right
              ? 'right'
              : null;

      if (activeDir) {
        const freshlyPressed = !prevDpad[activeDir];
        if (freshlyPressed || holdDir !== activeDir) {
          holdDir = activeDir;
          holdStart = now;
          lastRepeat = now;
          if (pressedNow[12] || pressedNow[13] || pressedNow[14] || pressedNow[15] || axisDpad[activeDir]) {
            emitLabel(
              activeDir === 'up'
                ? 'D-Pad Up'
                : activeDir === 'down'
                  ? 'D-Pad Down'
                  : activeDir === 'left'
                    ? 'D-Pad Left'
                    : 'D-Pad Right',
            );
          }
          act.onMoveFocus(activeDir);
        } else if (now - holdStart >= REPEAT_INITIAL_MS && now - lastRepeat >= REPEAT_INTERVAL_MS) {
          lastRepeat = now;
          act.onMoveFocus(activeDir);
        }
      } else {
        holdDir = null;
      }

      // Smooth Right Stick vertical scrolling (axes[3] standard, or axes[5] on some PC drivers)
      const rightY = Math.abs(axes[3] ?? 0) > 0.22 ? axes[3] : mapping !== 'standard' ? axes[5] ?? 0 : 0;
      if (Math.abs(rightY) > 0.22 && act.onScroll) {
        act.onScroll(Math.sign(rightY) * Math.pow(Math.abs(rightY), 1.4) * 28);
      }

      // Update diagnostic live visualizer state (throttled ~12 Hz unless buttons change)
      const pressedIndices: number[] = [];
      for (let i = 0; i < pressedNow.length; i++) {
        if (pressedNow[i]) pressedIndices.push(i);
      }
      if (axisDpad.up && !pressedIndices.includes(12)) pressedIndices.push(12);
      if (axisDpad.down && !pressedIndices.includes(13)) pressedIndices.push(13);
      if (axisDpad.left && !pressedIndices.includes(14)) pressedIndices.push(14);
      if (axisDpad.right && !pressedIndices.includes(15)) pressedIndices.push(15);

      const pressedKey = pressedIndices.join(',');
      if (pressedKey !== lastPressedKey || now - lastDiagPush > 90) {
        lastPressedKey = pressedKey;
        lastDiagPush = now;
        setStatus((prev) => ({
          ...prev,
          connected: true,
          name: pad.id || 'Xbox / Steam Deck Controller',
          mapping,
          buttonCount: pad.buttons.length,
          axisCount: axes.length,
          pressedButtons: pressedIndices,
          axes: axes.slice(0, 6).map((v) => Math.round(v * 100) / 100),
        }));
      }

      prevButtons = pressedNow;
      prevDpad = dpadNow;
    };

    const startPolling = (pad: Gamepad) => {
      setStatus((prev) => ({
        ...prev,
        connected: true,
        name: pad.id || 'Xbox / Steam Deck Controller',
        mapping: pad.mapping || 'non-standard',
        buttonCount: pad.buttons.length,
        axisCount: pad.axes.length,
      }));
      if (timerId === null) {
        timerId = window.setInterval(poll, 32);
      }
    };

    const stopPolling = () => {
      const pads = navigator.getGamepads?.() ?? [];
      const stillConnected = Array.from(pads).find((p): p is Gamepad => Boolean(p && p.connected));
      if (!stillConnected) {
        setStatus({
          connected: false,
          name: '',
          mapping: '',
          buttonCount: 0,
          axisCount: 0,
          lastButtonLabel: null,
          pressedButtons: [],
          axes: [],
        });
        if (timerId !== null) {
          window.clearInterval(timerId);
          timerId = null;
        }
        prevButtons = [];
      }
    };

    const onConnected = (e: GamepadEvent) => startPolling(e.gamepad);
    const onDisconnected = () => stopPolling();

    window.addEventListener('gamepadconnected', onConnected);
    window.addEventListener('gamepaddisconnected', onDisconnected);

    // Check if controller is already connected on mount
    const existing = Array.from(navigator.getGamepads?.() ?? []).find(
      (p): p is Gamepad => Boolean(p && p.connected),
    );
    if (existing) {
      startPolling(existing);
    }

    return () => {
      window.removeEventListener('gamepadconnected', onConnected);
      window.removeEventListener('gamepaddisconnected', onDisconnected);
      if (timerId !== null) window.clearInterval(timerId);
      if (clearLabelTimer !== null) window.clearTimeout(clearLabelTimer);
    };
  }, []);

  return status;
}

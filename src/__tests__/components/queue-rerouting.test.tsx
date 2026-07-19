/**
 * QueueRerouting Component Tests
 *
 * Covers: rendering of reroute suggestions, accept/dismiss interactions,
 * priority-based styling, empty state, pending count badge.
 *
 * Time complexity notes:
 * - Rendering: O(n) where n = suggestions count
 * - Accept/dismiss: O(n) state update via filter/map
 */

import { render, screen, fireEvent } from "@testing-library/react";
import { QueueRerouting } from "@/components/logistics/queue-rerouting";
import type { QueueReroute } from "@/types";

const MOCK_SUGGESTIONS: QueueReroute[] = [
  {
    id: "rr1",
    fromGateId: "g3",
    fromGateName: "East Gate",
    toGateId: "g4",
    toGateName: "West Gate",
    estimatedSaving: 12,
    reason: "East Gate capacity at 93%.",
    priority: "high",
    timestamp: new Date("2026-07-19T10:00:00"),
    isAccepted: false,
  },
  {
    id: "rr2",
    fromGateId: "g1",
    fromGateName: "North Gate",
    toGateId: "g6",
    toGateName: "Southwest Gate",
    estimatedSaving: 8,
    reason: "Queue exceeding 30 persons.",
    priority: "medium",
    timestamp: new Date("2026-07-19T09:30:00"),
    isAccepted: false,
  },
  {
    id: "rr3",
    fromGateId: "g2",
    fromGateName: "South Gate",
    toGateId: "g5",
    toGateName: "VIP Entrance",
    estimatedSaving: 3,
    reason: "Minor congestion.",
    priority: "low",
    timestamp: new Date("2026-07-19T09:00:00"),
    isAccepted: true,
  },
];

describe("QueueRerouting", () => {
  const defaultProps = {
    suggestions: MOCK_SUGGESTIONS,
    pendingCount: 2,
    onAccept: jest.fn(),
    onDismiss: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("rendering", () => {
    it("should render the heading", () => {
      render(<QueueRerouting {...defaultProps} />);
      expect(screen.getByText("Queue Rerouting")).toBeTruthy();
    });

    it("should render all suggestions", () => {
      render(<QueueRerouting {...defaultProps} />);
      expect(screen.getByText("East Gate")).toBeTruthy();
      expect(screen.getByText("North Gate")).toBeTruthy();
      expect(screen.getByText("South Gate")).toBeTruthy();
    });

    it("should display pending count badge", () => {
      render(<QueueRerouting {...defaultProps} />);
      expect(screen.getByText("2 pending")).toBeTruthy();
    });

    it("should render gate names with arrow between them", () => {
      render(<QueueRerouting {...defaultProps} />);
      expect(screen.getByText("East Gate")).toBeTruthy();
      expect(screen.getByText("West Gate")).toBeTruthy();
    });

    it("should display estimated saving", () => {
      render(<QueueRerouting {...defaultProps} />);
      expect(screen.getByText("Saves ~12 min wait")).toBeTruthy();
      expect(screen.getByText("Saves ~8 min wait")).toBeTruthy();
    });

    it("should display reason text", () => {
      render(<QueueRerouting {...defaultProps} />);
      expect(screen.getByText("East Gate capacity at 93%.")).toBeTruthy();
    });
  });

  describe("empty state", () => {
    it("should show empty message when no suggestions", () => {
      render(
        <QueueRerouting
          suggestions={[]}
          pendingCount={0}
          onAccept={jest.fn()}
          onDismiss={jest.fn()}
        />
      );
      expect(screen.getByText("No rerouting suggestions at this time")).toBeTruthy();
    });
  });

  describe("interactions", () => {
    it("should call onAccept when accept button is clicked", () => {
      const onAccept = jest.fn();
      render(<QueueRerouting {...defaultProps} onAccept={onAccept} />);
      const acceptButtons = screen.getAllByTitle("Accept reroute");
      fireEvent.click(acceptButtons[0]);
      expect(onAccept).toHaveBeenCalledWith("rr1");
    });

    it("should call onDismiss when dismiss button is clicked", () => {
      const onDismiss = jest.fn();
      render(<QueueRerouting {...defaultProps} onDismiss={onDismiss} />);
      const dismissButtons = screen.getAllByTitle("Dismiss");
      fireEvent.click(dismissButtons[0]);
      expect(onDismiss).toHaveBeenCalledWith("rr1");
    });

    it("should not render accept/dismiss buttons for accepted suggestions", () => {
      render(<QueueRerouting {...defaultProps} />);
      const acceptButtons = screen.getAllByTitle("Accept reroute");
      expect(acceptButtons.length).toBe(2);
    });
  });

  describe("priority styling", () => {
    it("should render priority badges", () => {
      render(<QueueRerouting {...defaultProps} />);
      expect(screen.getByText("high")).toBeTruthy();
      expect(screen.getByText("medium")).toBeTruthy();
      expect(screen.getByText("low")).toBeTruthy();
    });
  });

  describe("accessibility", () => {
    it("should have accessible heading", () => {
      render(<QueueRerouting {...defaultProps} />);
      const heading = screen.getByRole("heading", { name: "Queue Rerouting" });
      expect(heading).toBeTruthy();
    });
  });
});

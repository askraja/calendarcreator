#!/usr/bin/env bash
# ==============================================================================
# Force unmount any stuck temporary DMG disk images on macOS
# ==============================================================================

echo "🧹 Checking for stuck DMG disks and unmounting..."

# 1. Detach all volumes matching Sri Vaishnava Panchangam
for vol in /Volumes/"Sri Vaishnava Panchangam"*; do
  if [ -e "$vol" ]; then
    echo "Unmounting volume: $vol"
    hdiutil detach "$vol" -force 2>/dev/null || diskutil unmount force "$vol" 2>/dev/null || true
  fi
done

# 2. Check hdiutil info for any stuck disks
hdiutil info 2>/dev/null | grep -B 1 -A 5 "Sri Vaishnava" | grep "/dev/disk" | awk '{print $1}' | while read -r disk; do
  if [ -n "$disk" ]; then
    echo "Force detaching device: $disk"
    hdiutil detach "$disk" -force 2>/dev/null || diskutil unmountDisk force "$disk" 2>/dev/null || true
  fi
done

# 3. Kill any hung hdiutil or dmgbuild processes
killall hdiutil 2>/dev/null || true

echo "✓ All temporary disk locks cleared."

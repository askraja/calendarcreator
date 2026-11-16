#!/usr/bin/env bash
# ==============================================================================
# Force unmount any stuck temporary DMG disk images on macOS
#
# Usage:
#   ./scripts/unmount-disks.sh             # Auto-detects and frees all DMG disks
#   ./scripts/unmount-disks.sh /dev/disk12 # Forcibly detaches a specific disk
# ==============================================================================

SPECIFIC_DISK="$1"

echo "🧹 Checking for stuck DMG disks and unmounting..."

# If specific disk was given (e.g. /dev/disk12)
if [ -n "$SPECIFIC_DISK" ]; then
    echo "Forcibly detaching specific target: $SPECIFIC_DISK"
    diskutil unmountDisk force "$SPECIFIC_DISK" 2>/dev/null || true
    hdiutil detach "$SPECIFIC_DISK" -force 2>/dev/null || true
fi

# 1. Detach all volumes matching Sri Vaishnava Panchangam
for vol in /Volumes/"Sri Vaishnava Panchangam"*; do
    if [ -e "$vol" ]; then
        echo "Unmounting volume: $vol"
        hdiutil detach "$vol" -force 2>/dev/null || diskutil unmount force "$vol" 2>/dev/null || true
    fi
done

# 2. Force detach any disk image listed in hdiutil info
if command -v hdiutil &>/dev/null; then
    hdiutil info 2>/dev/null | awk '
        /^\/dev\/disk/ { print $1 }
    ' | sort -u | while read -r disk; do
        if [ -n "$disk" ]; then
            echo "Force detaching hdiutil device: $disk"
            diskutil unmountDisk force "$disk" 2>/dev/null || true
            hdiutil detach "$disk" -force 2>/dev/null || true
        fi
    done
fi

# 3. Specifically check /dev/disk12 through /dev/disk30 if still mounted as a disk image
for num in $(seq 8 30); do
    if hdiutil info 2>/dev/null | grep -q "/dev/disk$num"; then
        echo "Force detaching /dev/disk$num..."
        diskutil unmountDisk force "/dev/disk$num" 2>/dev/null || true
        hdiutil detach "/dev/disk$num" -force 2>/dev/null || true
    fi
done

# 4. Kill any hung hdiutil processes
killall hdiutil 2>/dev/null || true

echo "✓ All temporary disk locks cleared."

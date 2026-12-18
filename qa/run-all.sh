cd "$(dirname "$0")/.."
for t in check-integrity check-rooms check-modals check-tabs check-figures check-labs audit-names check-rosters check-quests check-exam check-photo-gate check-syllabus check-dropin check-flat check-live-photos check-zoo-plaques check-team-profiles check-links check-sweep check-no-public-slots; do
  timeout 3300 python3 -u qa/$t.py > /tmp/qq-$t.txt 2>&1; echo "$t exit $?" >> /tmp/qa-summary.txt
done
timeout 120 python3 qa/check-unlinked-jpgs.py > /tmp/qq-unlinked-jpgs.txt 2>&1; echo "unlinked-jpgs exit $?" >> /tmp/qa-summary.txt
timeout 300 node qa/check-anatomy3d.js > /tmp/qq-anat3d.txt 2>&1; echo "anatomy3d exit $?" >> /tmp/qa-summary.txt
timeout 300 node qa/check-country-navigation.js > /tmp/qq-cn.txt 2>&1; echo "country-nav exit $?" >> /tmp/qa-summary.txt
timeout 60 python3 qa/check-award-ids.py > /tmp/qq-award-ids.txt 2>&1; echo "award-ids exit $?" >> /tmp/qa-summary.txt
timeout 1500 node qa/check-extra-awards.js > /tmp/qq-extra-awards.txt 2>&1; echo "extra-awards exit $?" >> /tmp/qa-summary.txt
timeout 120 node qa/check-fof-unique.js > /tmp/qq-fof-unique.txt 2>&1; echo "fof-unique exit $?" >> /tmp/qa-summary.txt
echo DONE >> /tmp/qa-summary.txt

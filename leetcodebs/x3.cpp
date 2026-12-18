//
// Created by Administrator on 2026/12/17.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        map<char, int> cnt;
        int l = 0, r = 0;
        int ans = 0;
        while (r < s.length()) {
            char c = s[r];
            cnt[c]++;
            if (cnt[c] == 1) {
                ans = max(ans, (r - l + 1));
            } else {
                while (cnt[c] > 1 && l < r) {
                    cnt[s[l]]--;
                    l++;
                }
            }
            r++;
        }
        return ans;
    }
};
int main() {
    Solution s;
    cout << s.lengthOfLongestSubstring("abcabcbb") << endl;
}
//
// Created by Administrator on 2026/12/17.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    bool wordBreak(string s, vector<string>& wordDict) {
        int dp[s.size() + 1];
        memset(dp, 0, sizeof(dp));
        dp[0] = 1;
        map<string, int> mp;
        for (auto per : wordDict) {
            mp[per] = 1;
        }
        for (int i = 1; i <= s.size(); i++) {
            for (int j = i; j > 0; j--) {
                string s1 = s.substr(j - 1, i - j + 1);
                if (dp[j - 1] == 1 && mp[s1]) {
                    dp[i] = 1;
                    break;
                }
            }
        }
        return dp[s.size()] == 1;
    }
};

int main() {
    Solution s;
    string s1 = "leetcode";
    vector<string> wordDict = {"leet", "code"};
    cout << s.wordBreak(s1, wordDict);
}
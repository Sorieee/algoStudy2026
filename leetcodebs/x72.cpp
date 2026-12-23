//
// Created by Administrator on 2026/12/22.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int minDistance(string word1, string word2) {
        int dp[word1.length() + 1][word2.length() + 1];
        if (word1.length() == 0 || word2.length() == 0) {
            return max(word1.length(), word2.length());
        }
        for (int i = 0; i <= word1.length(); i++) {
            for (int j = 0; j <= word2.length(); j++) {
                dp[i][j] = 0x3fffffff;
                if (i == 0 || j == 0) {
                    dp[i][j] = max(i, j);
                }
            }
        }
        // dp[i][j] w1的前i个字符变成w2的前j个字符所需要的最小步骤
        for (int i = 1; i <= word1.length(); i++) {
            for (int j = 1; j <= word2.length(); j++) {
                char t1C = word1[i - 1];
                char t2C = word2[j - 1];
                if (t1C == t2C) {
                    dp[i][j] = min(dp[i][j], dp[i - 1][j - 1]);
                } else {
                    // 删除i [i-1][j] + 1,
                    // 变i dp[i - 1][j - 1] + 1;
                    // 增加一个 [i][j-1] + 1;
                    dp[i][j] = min(min(dp[i - 1][j], dp[i][j - 1]), dp[i - 1][j - 1]) + 1;
                }
            }
        }
        return dp[word1.length()][word2.length()];
    }
};
int main() {
    Solution s;
    cout << s.minDistance("dinitrophenylhydrazine", "phenylhydrazine") << endl;
}
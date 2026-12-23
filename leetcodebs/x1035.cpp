//
// Created by Administrator on 2026/12/22.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int maxUncrossedLines(vector<int>& nums1, vector<int>& nums2) {
        int dp[nums1.size() + 1][nums2.size() + 1];
        for (int i = 0; i <= nums1.size(); i++) {
            for (int j = 0; j <= nums2.size(); j++) {
                dp[i][j] = 0;
            }
        }

        for (int i = 1; i <= nums1.size(); i++) {
            for (int j = 1; j <= nums2.size(); j++) {
                if (nums1[i - 1] == nums2[j - 1]) {
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                } else {
                    dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
                }
            }
        }
        return dp[nums1.size()][nums2.size()];
    }
};
int main() {
    vector<int> nums1 = {1};
    vector<int> nums2 = {1, 3};

}
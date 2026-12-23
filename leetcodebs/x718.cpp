//
// Created by Administrator on 2026/12/22.
//
#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int findLength(vector<int>& nums1, vector<int>& nums2) {
        int dp[nums1.size() + 1][nums1.size() + 1];
        for (int i = 0; i <= nums1.size(); i++) {
            for (int j = 0; j <= nums2.size(); j++) {
                dp[i][j] = 0;
            }
        }
        int ans = 0;
        for (int i = 1; i <= nums1.size(); i++) {
            for (int j = 1; j <= nums2.size(); j++) {
                int n1 = nums1[i - 1];
                int n2 = nums2[j - 1];
                if (n1 == n2) {
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                    ans = max(ans, dp[i][j]);
                } else {
                    dp[i][j] = 0;
                }
            }
        }
        return ans;
    }
};
int main() {
    vector<int> nums1 = {1,1,0,0,1,1};
    vector<int> nums2 = {0,0};
    Solution s;
    cout << s.findLength(nums1, nums2) << endl;
}
//
// Created by Administrator on 2026/12/17.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int minSubArrayLen(int target, vector<int>& nums) {
        int ans = 0;
        int curTotal = 0;
        int curCnt = 0;
        int l = 0, r = 0;
        while (r < nums.size()) {
            curTotal += nums[r];
            while (l <= r && curTotal >= target) {
                if (ans == 0 || ans > (r - l + 1)) {
                    ans = (r - l) + 1;
                }
                curTotal -= nums[l];
                l++;
            }
            r++;
        }
        return ans;
    }
};
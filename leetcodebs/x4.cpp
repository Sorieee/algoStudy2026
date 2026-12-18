//
// Created by Administrator on 2026/12/16.
//
#include <bits/stdc++.h>
using namespace std;
#define MAX_INT 0x3fffffff
class Solution {
public:

    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        int totalLen = nums1.size() + nums2.size();
        int n = nums1.size();
        int m = nums2.size();
        if (n > m) {
            swap(nums1, nums2);
            swap(n, m);
        }
        int leftTotal = totalLen % 2 == 0 ? totalLen / 2 : totalLen / 2 + 1;
        int l = 0, r = n;
        while (l < r) {
            int mid = (l + r) / 2;
            int mid2 = leftTotal - mid;
            if (nums1[mid] < nums2[mid2 - 1]) {
                l = mid + 1;
            } else {
                r = mid;
            }
        }
        int l2 = leftTotal - l;

        int lNum1 = l == 0 ? -MAX_INT : nums1[l - 1];
        int lNum2 = l2 == 0 ? -MAX_INT : nums2[l2 - 1];
        int rNum1 = l == n ? MAX_INT : nums1[l];
        int rNum2 = l2 == m ? MAX_INT : nums2[l2];
        double ans = 0;
        if (totalLen % 2 == 1) {
            ans = max(lNum1, lNum2);
        } else {
            ans = (min(rNum1, rNum2) + max(lNum1, lNum2)) / 2.0;
        }
        return ans;
    }
};
int main() {
    Solution s;
    vector<int> nums1 = {1,3};
    vector<int> nums2 = {2,4};

    cout << s.findMedianSortedArrays(nums1, nums2) << endl;
}
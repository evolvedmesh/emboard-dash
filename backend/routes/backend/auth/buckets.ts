export class AccessTokenBucket {
  static bucket: AccessTokenBucketItem[] = []

  static getItem(discordId: string) {
    return this.bucket.find((item) => item.discordId == discordId);
  }

  static addItem(item: AccessTokenBucketItem) {
    if (this.getItem(item.discordId)) {
      this.bucket[this.bucket.indexOf(item)] = item;
      return;
    }
    this.bucket.push(item);
  }

  static removeItem(item: AccessTokenBucketItem) {
    const i = this.bucket.indexOf(item);
    if (i == -1) {
      return;
    }
    this.bucket.splice(i, 1);
  }
}
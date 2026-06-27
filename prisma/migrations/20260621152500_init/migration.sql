-- CreateTable
CREATE TABLE "users" (
    "id" BIGSERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(150),
    "mobile" VARCHAR(15) NOT NULL,
    "password_hash" VARCHAR(255),
    "role" VARCHAR(30) DEFAULT 'customer',
    "cust_type" VARCHAR(30) DEFAULT 'online',
    "avatar_url" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" BIGSERIAL NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "brand" VARCHAR(100) NOT NULL,
    "sku" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "frame_type" VARCHAR(50) NOT NULL,
    "material" VARCHAR(50) NOT NULL,
    "shape" VARCHAR(50) NOT NULL,
    "gender" VARCHAR(30) NOT NULL,
    "color" VARCHAR(50),
    "price" DECIMAL(10,2) NOT NULL,
    "stock_quantity" INTEGER NOT NULL DEFAULT 0,
    "image_url" TEXT,
    "image_gallery" JSONB DEFAULT '[]',
    "default_reminder_months" INTEGER NOT NULL DEFAULT 12,
    "virtual_tryon_model_url" TEXT,
    "ar_overlay_metadata" JSONB,
    "is_active" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cart_items" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "product_id" BIGINT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cart_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "ord_type" VARCHAR(30) NOT NULL,
    "status" VARCHAR(50) DEFAULT 'pending',
    "frame_price" DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    "glass_price" DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    "discount" DECIMAL(10,2) DEFAULT 0.00,
    "total_price" DECIMAL(10,2) NOT NULL,
    "pay_status" VARCHAR(50) DEFAULT 'pending',
    "pay_method" VARCHAR(50) NOT NULL,
    "transaction_id" VARCHAR(100),
    "reminder_months" INTEGER NOT NULL DEFAULT 12,
    "reminder_date" DATE NOT NULL,
    "reminder_sent" BOOLEAN DEFAULT false,
    "admin_notes" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_items" (
    "id" BIGSERIAL NOT NULL,
    "order_id" BIGINT NOT NULL,
    "product_id" BIGINT,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "unit_price" DECIMAL(10,2) NOT NULL,
    "custom_frame_name" VARCHAR(150),
    "glass_type" VARCHAR(100),
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "eye_prescriptions" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT,
    "order_id" BIGINT,
    "od_sphere" DECIMAL(5,2),
    "od_cylinder" DECIMAL(5,2),
    "od_axis" INTEGER,
    "od_add" DECIMAL(4,2),
    "od_pd" DECIMAL(4,1),
    "os_sphere" DECIMAL(5,2),
    "os_cylinder" DECIMAL(5,2),
    "os_axis" INTEGER,
    "os_add" DECIMAL(4,2),
    "os_pd" DECIMAL(4,1),
    "prescription_date" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "prescribed_by" VARCHAR(150),
    "notes" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "eye_prescriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reminders_log" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "order_id" BIGINT NOT NULL,
    "scheduled_date" DATE NOT NULL,
    "sent_date" TIMESTAMPTZ,
    "status" VARCHAR(30) DEFAULT 'scheduled',
    "message_content" TEXT NOT NULL,
    "channel" VARCHAR(30) DEFAULT 'sms',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reminders_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_mobile_key" ON "users"("mobile");

-- CreateIndex
CREATE UNIQUE INDEX "products_sku_key" ON "products"("sku");

-- CreateIndex
CREATE INDEX "products_brand_idx" ON "products"("brand");

-- CreateIndex
CREATE INDEX "products_price_idx" ON "products"("price");

-- CreateIndex
CREATE INDEX "cart_items_user_id_idx" ON "cart_items"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "cart_items_user_id_product_id_key" ON "cart_items"("user_id", "product_id");

-- CreateIndex
CREATE INDEX "orders_user_id_idx" ON "orders"("user_id");

-- CreateIndex
CREATE INDEX "order_items_order_id_idx" ON "order_items"("order_id");

-- CreateIndex
CREATE INDEX "eye_prescriptions_user_id_idx" ON "eye_prescriptions"("user_id");

-- AddForeignKey
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "eye_prescriptions" ADD CONSTRAINT "eye_prescriptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "eye_prescriptions" ADD CONSTRAINT "eye_prescriptions_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reminders_log" ADD CONSTRAINT "reminders_log_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reminders_log" ADD CONSTRAINT "reminders_log_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

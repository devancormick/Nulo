--
-- PostgreSQL database dump
--


-- Dumped from database version 15.12
-- Dumped by pg_dump version 15.16

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: prj_UBbYe52dnGoo; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA "prj_UBbYe52dnGoo";


--
-- Name: prj_UBbYe52dnGoo_auth; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA "prj_UBbYe52dnGoo_auth";


--
-- Name: prj_UBbYe52dnGoo_storage; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA "prj_UBbYe52dnGoo_storage";


--
-- Name: auth_uid(); Type: FUNCTION; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE FUNCTION "prj_UBbYe52dnGoo_auth".auth_uid() RETURNS uuid
    LANGUAGE sql
    AS $$
  SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;


--
-- Name: role(); Type: FUNCTION; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE FUNCTION "prj_UBbYe52dnGoo_auth".role() RETURNS text
    LANGUAGE sql
    AS $$
  SELECT COALESCE(current_setting('request.jwt.claim.role', true), 'anon')
$$;


--
-- Name: foldername(text); Type: FUNCTION; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

CREATE FUNCTION "prj_UBbYe52dnGoo_storage".foldername(name text) RETURNS text[]
    LANGUAGE sql IMMUTABLE
    AS $$
  SELECT string_to_array(name, '/')
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: crm_appointments; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".crm_appointments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    calendar_id uuid,
    contact_id uuid,
    contact_email text NOT NULL,
    contact_name text,
    contact_phone text,
    title text,
    starts_at timestamp with time zone NOT NULL,
    ends_at timestamp with time zone NOT NULL,
    status text DEFAULT 'confirmed'::text,
    notes text,
    source text DEFAULT 'manual'::text,
    google_event_id text,
    calendly_event_id text,
    assigned_user_id text,
    assigned_membership_id uuid,
    participant_count integer DEFAULT 1,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT crm_appointments_source_check CHECK ((source = ANY (ARRAY['manual'::text, 'public_link'::text, 'google'::text, 'calendly'::text]))),
    CONSTRAINT crm_appointments_status_check CHECK ((status = ANY (ARRAY['confirmed'::text, 'cancelled'::text, 'completed'::text, 'no_show'::text, 'rescheduled'::text])))
);


--
-- Name: crm_availability; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".crm_availability (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    calendar_id uuid,
    day_of_week integer NOT NULL,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT crm_availability_day_of_week_check CHECK (((day_of_week >= 0) AND (day_of_week <= 6)))
);


--
-- Name: crm_calendar_members; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".crm_calendar_members (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    calendar_id uuid,
    user_id text NOT NULL,
    user_google_calendar_id text,
    priority integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: crm_calendars; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".crm_calendars (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text DEFAULT 'Default Calendar'::text NOT NULL,
    slug text,
    description text,
    calendar_type text DEFAULT 'personal'::text,
    owner_user_id text,
    max_participants integer DEFAULT 1,
    date_range_days integer,
    slot_duration integer DEFAULT 30,
    slot_interval integer DEFAULT 0,
    max_bookings_per_day integer,
    min_notice_hours integer DEFAULT 1,
    buffer_before integer DEFAULT 0,
    buffer_after integer DEFAULT 0,
    timezone text DEFAULT 'America/New_York'::text,
    is_active boolean DEFAULT true,
    meeting_location_type text DEFAULT 'custom'::text,
    meeting_location_value text,
    google_calendar_id text,
    google_refresh_token text,
    calendly_user_uri text,
    calendly_webhook_id text,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    calendly_connection_id uuid,
    CONSTRAINT crm_calendars_calendar_type_check CHECK ((calendar_type = ANY (ARRAY['personal'::text, 'round_robin'::text, 'class'::text, 'collective'::text])))
);


--
-- Name: crm_calendly_connections; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".crm_calendly_connections (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id text NOT NULL,
    calendly_user_uri text NOT NULL,
    calendly_user_email text,
    calendly_user_name text,
    calendly_org_uri text,
    encrypted_access_token text NOT NULL,
    signing_key text NOT NULL,
    webhook_id text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: crm_campaigns; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".crm_campaigns (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    subject text,
    html_body text,
    text_body text,
    status text DEFAULT 'draft'::text,
    list_id uuid,
    filter_query jsonb,
    list_ids jsonb,
    style_preset text,
    images jsonb,
    scheduled_at timestamp with time zone,
    sent_at timestamp with time zone,
    total_recipients integer DEFAULT 0,
    total_sent integer DEFAULT 0,
    total_opened integer DEFAULT 0,
    total_clicked integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT crm_campaigns_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'scheduled'::text, 'sending'::text, 'sent'::text, 'failed'::text])))
);


--
-- Name: crm_contact_lists; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".crm_contact_lists (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    contact_id uuid NOT NULL,
    list_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: crm_contacts; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".crm_contacts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email text NOT NULL,
    name text,
    phone text,
    sms_opt_in boolean DEFAULT false,
    address jsonb,
    source text DEFAULT 'manual'::text,
    tags text[] DEFAULT '{}'::text[],
    metadata jsonb DEFAULT '{}'::jsonb,
    ecom_customer_id uuid,
    total_orders integer DEFAULT 0,
    total_spent integer DEFAULT 0,
    last_order_at timestamp with time zone,
    subscribed boolean DEFAULT true,
    subscribed_at timestamp with time zone DEFAULT now(),
    unsubscribed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT crm_contacts_source_check CHECK ((source = ANY (ARRAY['form'::text, 'ecom'::text, 'import'::text, 'manual'::text, 'auth'::text])))
);


--
-- Name: crm_events; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".crm_events (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    contact_id uuid,
    campaign_id uuid,
    event_type text NOT NULL,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT crm_events_event_type_check CHECK ((event_type = ANY (ARRAY['sent'::text, 'opened'::text, 'clicked'::text, 'bounced'::text, 'unsubscribed'::text])))
);


--
-- Name: crm_flow_logs; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".crm_flow_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    flow_id uuid,
    step_id uuid,
    contact_id uuid,
    trigger_event text NOT NULL,
    status text DEFAULT 'executed'::text,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT crm_flow_logs_status_check CHECK ((status = ANY (ARRAY['executed'::text, 'failed'::text, 'skipped'::text])))
);


--
-- Name: crm_flow_steps; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".crm_flow_steps (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    flow_id uuid,
    step_order integer NOT NULL,
    action_type text NOT NULL,
    action_config jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT crm_flow_steps_action_type_check CHECK ((action_type = ANY (ARRAY['send_email'::text, 'add_tag'::text, 'add_to_list'::text])))
);


--
-- Name: crm_flows; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".crm_flows (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    trigger_type text NOT NULL,
    trigger_config jsonb DEFAULT '{}'::jsonb,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT crm_flows_trigger_type_check CHECK ((trigger_type = ANY (ARRAY['contact.subscribed'::text, 'order.placed'::text, 'contact.tagged'::text, 'user.registered'::text, 'appointment.booked'::text])))
);


--
-- Name: crm_lists; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".crm_lists (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    description text,
    filter_query jsonb,
    is_dynamic boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: ecom_collections; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".ecom_collections (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    handle text,
    description text,
    image_url text,
    sort_order text DEFAULT 'manual'::text,
    is_visible boolean DEFAULT true,
    published_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT ecom_collections_sort_order_check CHECK ((sort_order = ANY (ARRAY['manual'::text, 'best-selling'::text, 'alpha-asc'::text, 'alpha-desc'::text, 'price-asc'::text, 'price-desc'::text, 'created-asc'::text, 'created-desc'::text])))
);


--
-- Name: ecom_customers; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".ecom_customers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    stripe_customer_id text,
    email text NOT NULL,
    name text,
    phone text,
    address jsonb,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: ecom_order_items; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".ecom_order_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid,
    product_id uuid,
    variant_id uuid,
    product_name text NOT NULL,
    variant_title text,
    sku text,
    quantity integer NOT NULL,
    unit_price integer NOT NULL,
    total integer NOT NULL
);


--
-- Name: ecom_orders; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".ecom_orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    stripe_payment_intent_id text,
    stripe_checkout_session_id text,
    customer_id uuid,
    status text DEFAULT 'pending'::text,
    subtotal integer DEFAULT 0 NOT NULL,
    tax integer DEFAULT 0,
    shipping integer DEFAULT 0,
    total integer DEFAULT 0 NOT NULL,
    shipping_address jsonb,
    notes text,
    tracking_code text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT ecom_orders_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'paid'::text, 'shipped'::text, 'delivered'::text, 'cancelled'::text, 'refunded'::text])))
);


--
-- Name: ecom_packages; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".ecom_packages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    type text DEFAULT 'box'::text NOT NULL,
    length numeric(10,2),
    width numeric(10,2),
    height numeric(10,2),
    weight numeric(10,2),
    price integer DEFAULT 0,
    is_free_shipping boolean DEFAULT false,
    is_default boolean DEFAULT false,
    shipping_prompt text DEFAULT 'Free shipping on all orders'::text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT ecom_packages_type_check CHECK ((type = ANY (ARRAY['box'::text, 'envelope'::text, 'soft_package'::text, 'digital'::text])))
);


--
-- Name: ecom_product_collections; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".ecom_product_collections (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id uuid NOT NULL,
    collection_id uuid NOT NULL,
    "position" integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: ecom_product_options; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".ecom_product_options (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id uuid NOT NULL,
    name text NOT NULL,
    "position" integer DEFAULT 0,
    "values" text[] DEFAULT '{}'::text[],
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: ecom_product_variants; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".ecom_product_variants (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id uuid NOT NULL,
    title text NOT NULL,
    sku text,
    barcode text,
    price integer NOT NULL,
    inventory_qty integer DEFAULT 0,
    weight numeric(10,2),
    weight_unit text DEFAULT 'lb'::text,
    option1 text,
    option2 text,
    option3 text,
    image_url text,
    "position" integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT ecom_product_variants_weight_unit_check CHECK ((weight_unit = ANY (ARRAY['lb'::text, 'kg'::text, 'oz'::text, 'g'::text])))
);


--
-- Name: ecom_products; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".ecom_products (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    handle text,
    description text,
    price integer DEFAULT 0 NOT NULL,
    sku text,
    inventory_qty integer DEFAULT 0,
    images text[] DEFAULT '{}'::text[],
    status text DEFAULT 'draft'::text,
    has_variants boolean DEFAULT false,
    vendor text,
    product_type text,
    tags text[] DEFAULT '{}'::text[],
    metadata jsonb DEFAULT '{}'::jsonb,
    package_id uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT ecom_products_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'active'::text, 'archived'::text])))
);


--
-- Name: hk_activity_log; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".hk_activity_log (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    staff_email text,
    action text NOT NULL,
    entity_type text,
    entity_id text,
    details jsonb,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: hk_pets; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".hk_pets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    customer_id uuid,
    customer_email text,
    name text,
    pet_type text NOT NULL,
    breed text,
    age_years integer,
    weight_kg numeric,
    activity_level text,
    allergies text[] DEFAULT ARRAY[]::text[],
    health_notes text,
    recommended_product_id uuid,
    recommended_product_handle text,
    daily_portion_grams integer,
    monthly_portions integer,
    recommendation_reason text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: hk_staff; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".hk_staff (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email text NOT NULL,
    name text,
    role text DEFAULT 'sales'::text NOT NULL,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: hk_subscriptions; Type: TABLE; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo".hk_subscriptions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    customer_id uuid,
    customer_email text NOT NULL,
    customer_name text,
    pet_name text,
    pet_type text,
    pet_age integer,
    pet_weight_kg numeric,
    product_id uuid,
    product_name text NOT NULL,
    plan_interval text DEFAULT 'monthly'::text NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    unit_price integer NOT NULL,
    total_price integer NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    next_delivery_date date,
    stripe_subscription_id text,
    shipping_address jsonb,
    notes text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: identities; Type: TABLE; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo_auth".identities (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    provider text NOT NULL,
    identity_data jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: users; Type: TABLE; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo_auth".users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email text,
    encrypted_password text,
    email_confirmed_at timestamp with time zone,
    phone text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    last_sign_in_at timestamp with time zone,
    raw_app_meta_data jsonb DEFAULT '{}'::jsonb,
    raw_user_meta_data jsonb DEFAULT '{}'::jsonb,
    is_anonymous boolean DEFAULT false,
    phone_confirmed_at timestamp with time zone,
    confirmation_token text,
    confirmation_sent_at timestamp with time zone,
    recovery_token text,
    recovery_sent_at timestamp with time zone
);


--
-- Name: buckets; Type: TABLE; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo_storage".buckets (
    id text NOT NULL,
    name text NOT NULL,
    public boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    file_size_limit bigint,
    allowed_mime_types text[]
);


--
-- Name: objects; Type: TABLE; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

CREATE TABLE "prj_UBbYe52dnGoo_storage".objects (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    bucket_id text,
    name text NOT NULL,
    owner uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    last_accessed_at timestamp with time zone,
    metadata jsonb DEFAULT '{}'::jsonb,
    path_tokens text[],
    version text
);


--
-- Data for Name: crm_appointments; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".crm_appointments (id, calendar_id, contact_id, contact_email, contact_name, contact_phone, title, starts_at, ends_at, status, notes, source, google_event_id, calendly_event_id, assigned_user_id, assigned_membership_id, participant_count, metadata, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: crm_availability; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".crm_availability (id, calendar_id, day_of_week, start_time, end_time, is_active, created_at) FROM stdin;
c32b9a51-64b7-4835-8ea3-77ec0834eeea	10c9aac8-fd12-44ea-9131-d62049f7e6d0	1	09:00:00	17:00:00	t	2026-04-29 20:03:38.281225+00
5a837a25-e4eb-432f-8952-645d9f67f968	10c9aac8-fd12-44ea-9131-d62049f7e6d0	2	09:00:00	17:00:00	t	2026-04-29 20:03:38.281225+00
bd537e43-7664-4006-afdd-22a157570cb0	10c9aac8-fd12-44ea-9131-d62049f7e6d0	3	09:00:00	17:00:00	t	2026-04-29 20:03:38.281225+00
f849e3a7-12c8-41ad-8340-4ad53f353ff3	10c9aac8-fd12-44ea-9131-d62049f7e6d0	4	09:00:00	17:00:00	t	2026-04-29 20:03:38.281225+00
5a8d1f28-981b-4e9c-bc7f-40bc685c2c13	10c9aac8-fd12-44ea-9131-d62049f7e6d0	5	09:00:00	17:00:00	t	2026-04-29 20:03:38.281225+00
\.


--
-- Data for Name: crm_calendar_members; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".crm_calendar_members (id, calendar_id, user_id, user_google_calendar_id, priority, created_at) FROM stdin;
3b38df53-6320-4eeb-8db8-208a1df138c2	10c9aac8-fd12-44ea-9131-d62049f7e6d0	69f26362128688bda3107a70	\N	0	2026-04-29 20:03:38.075555+00
\.


--
-- Data for Name: crm_calendars; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".crm_calendars (id, name, slug, description, calendar_type, owner_user_id, max_participants, date_range_days, slot_duration, slot_interval, max_bookings_per_day, min_notice_hours, buffer_before, buffer_after, timezone, is_active, meeting_location_type, meeting_location_value, google_calendar_id, google_refresh_token, calendly_user_uri, calendly_webhook_id, metadata, created_at, updated_at, calendly_connection_id) FROM stdin;
10c9aac8-fd12-44ea-9131-d62049f7e6d0	Default Calendar	\N	\N	personal	69f26362128688bda3107a70	1	\N	30	0	\N	1	0	0	America/New_York	t	custom	\N	\N	\N	\N	\N	{}	2026-04-29 20:03:37.979923+00	2026-04-29 20:03:37.979923+00	\N
\.


--
-- Data for Name: crm_calendly_connections; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".crm_calendly_connections (id, user_id, calendly_user_uri, calendly_user_email, calendly_user_name, calendly_org_uri, encrypted_access_token, signing_key, webhook_id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: crm_campaigns; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".crm_campaigns (id, name, subject, html_body, text_body, status, list_id, filter_query, list_ids, style_preset, images, scheduled_at, sent_at, total_recipients, total_sent, total_opened, total_clicked, created_at) FROM stdin;
\.


--
-- Data for Name: crm_contact_lists; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".crm_contact_lists (id, contact_id, list_id, created_at) FROM stdin;
\.


--
-- Data for Name: crm_contacts; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".crm_contacts (id, email, name, phone, sms_opt_in, address, source, tags, metadata, ecom_customer_id, total_orders, total_spent, last_order_at, subscribed, subscribed_at, unsubscribed_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: crm_events; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".crm_events (id, contact_id, campaign_id, event_type, metadata, created_at) FROM stdin;
\.


--
-- Data for Name: crm_flow_logs; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".crm_flow_logs (id, flow_id, step_id, contact_id, trigger_event, status, metadata, created_at) FROM stdin;
\.


--
-- Data for Name: crm_flow_steps; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".crm_flow_steps (id, flow_id, step_order, action_type, action_config, created_at) FROM stdin;
\.


--
-- Data for Name: crm_flows; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".crm_flows (id, name, trigger_type, trigger_config, is_active, created_at, updated_at) FROM stdin;
a63d8f44-a02c-4128-802f-b6e7e1727ee9	Welcome Email	contact.subscribed	{}	f	2026-04-29 20:03:37.747211+00	2026-04-29 20:03:37.747211+00
b1a23e6f-0b25-47d5-985e-cca2905d3d9f	Order Confirmation	order.placed	{}	f	2026-04-29 20:03:37.747211+00	2026-04-29 20:03:37.747211+00
\.


--
-- Data for Name: crm_lists; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".crm_lists (id, name, description, filter_query, is_dynamic, created_at) FROM stdin;
\.


--
-- Data for Name: ecom_collections; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".ecom_collections (id, title, handle, description, image_url, sort_order, is_visible, published_at, created_at, updated_at) FROM stdin;
7049b6ac-13f4-4dc8-b03f-e34d8b534a34	For Dogs	dogs	Premium nutrition tailored for dogs of every breed and age	\N	manual	t	\N	2026-04-29 20:16:38.976767+00	2026-04-29 20:16:38.976767+00
7f9e01d0-2790-49d9-9327-3235fa9ae7d0	For Cats	cats	Gourmet recipes designed for feline health and happiness	\N	manual	t	\N	2026-04-29 20:16:38.976767+00	2026-04-29 20:16:38.976767+00
05deb834-892b-43f7-8edc-6bafecb50ec4	Subscription Plans	subscriptions	Save 20% with auto-delivery — never run out	\N	manual	t	\N	2026-04-29 20:16:38.976767+00	2026-04-29 20:16:38.976767+00
a9a6f69f-1292-458e-b5a6-98e4316ad8d3	Best Sellers	best-sellers	Loved by 50,000+ pet parents	\N	best-selling	t	\N	2026-04-29 20:16:38.976767+00	2026-04-29 20:16:38.976767+00
\.


--
-- Data for Name: ecom_customers; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".ecom_customers (id, stripe_customer_id, email, name, phone, address, created_at) FROM stdin;
a3985982-d4b5-41c4-a128-df54c3c75f8e	\N	marie.dupont@example.com	Marie Dupont	\N	\N	2026-04-29 20:17:34.882648+00
16c3f4e9-81ff-4706-ae44-934bc10166f1	\N	paul.martin@example.com	Paul Martin	\N	\N	2026-04-29 20:17:34.882648+00
9ad66109-3285-4abf-8b56-55d2529dfa9e	\N	sophie.bernard@example.com	Sophie Bernard	\N	\N	2026-04-29 20:17:34.882648+00
\.


--
-- Data for Name: ecom_order_items; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".ecom_order_items (id, order_id, product_id, variant_id, product_name, variant_title, sku, quantity, unit_price, total) FROM stdin;
\.


--
-- Data for Name: ecom_orders; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".ecom_orders (id, stripe_payment_intent_id, stripe_checkout_session_id, customer_id, status, subtotal, tax, shipping, total, shipping_address, notes, tracking_code, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: ecom_packages; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".ecom_packages (id, name, type, length, width, height, weight, price, is_free_shipping, is_default, shipping_prompt, created_at, updated_at) FROM stdin;
b09399ff-52e0-487c-8e05-16fd45fe2d75	Default Shipping	box	\N	\N	\N	\N	0	t	t	Free shipping on all orders	2026-04-29 20:03:35.040647+00	2026-04-29 20:03:35.040647+00
\.


--
-- Data for Name: ecom_product_collections; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".ecom_product_collections (id, product_id, collection_id, "position", created_at) FROM stdin;
82b83d73-7a09-4707-848e-71c731234061	d81ad853-84a8-4760-a5bc-b6449c213f31	7049b6ac-13f4-4dc8-b03f-e34d8b534a34	0	2026-04-29 20:17:34.882648+00
f504b54a-3556-409b-a0c6-c97f60e822fe	fcb4437c-f1b7-4d59-b03c-f90d737d10a6	7049b6ac-13f4-4dc8-b03f-e34d8b534a34	1	2026-04-29 20:17:34.882648+00
8a9a148c-7273-45a9-b4dd-6fe2f2a29070	21a86653-0d27-4d28-a273-2ef64785daff	7049b6ac-13f4-4dc8-b03f-e34d8b534a34	2	2026-04-29 20:17:34.882648+00
03d4e0e2-ab0a-4807-a2d8-7e7150fb63a0	061e322c-822d-43fd-9735-dddfcc931fe9	7049b6ac-13f4-4dc8-b03f-e34d8b534a34	3	2026-04-29 20:17:34.882648+00
2f3466f6-77e0-46f4-84e1-22163bb95324	4453dfd9-73db-4310-be00-17d9aa3319f6	7f9e01d0-2790-49d9-9327-3235fa9ae7d0	0	2026-04-29 20:17:34.882648+00
10c66ab9-df90-42fb-92db-3cf8f4b54ba8	ae0ef63d-a446-400a-924e-08e10bfff47c	7f9e01d0-2790-49d9-9327-3235fa9ae7d0	1	2026-04-29 20:17:34.882648+00
e3531779-aaec-4c08-bcb1-26bb3c054305	bcef10ef-bcdc-4655-abf6-8e1101fb5abf	7f9e01d0-2790-49d9-9327-3235fa9ae7d0	2	2026-04-29 20:17:34.882648+00
14575377-be5f-4303-8171-cf6ae97d6b59	b9b86690-a1a4-4480-b1b0-4fdadaf73767	7f9e01d0-2790-49d9-9327-3235fa9ae7d0	3	2026-04-29 20:17:34.882648+00
59d31c43-326f-4029-b4c1-6fb6e7250ec1	d81ad853-84a8-4760-a5bc-b6449c213f31	a9a6f69f-1292-458e-b5a6-98e4316ad8d3	0	2026-04-29 20:17:34.882648+00
07defdd6-8261-46b4-a201-7aa2fb7828e6	fcb4437c-f1b7-4d59-b03c-f90d737d10a6	a9a6f69f-1292-458e-b5a6-98e4316ad8d3	1	2026-04-29 20:17:34.882648+00
16a3126e-3374-4a33-8f40-ca342c1c2522	4453dfd9-73db-4310-be00-17d9aa3319f6	a9a6f69f-1292-458e-b5a6-98e4316ad8d3	2	2026-04-29 20:17:34.882648+00
\.


--
-- Data for Name: ecom_product_options; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".ecom_product_options (id, product_id, name, "position", "values", created_at) FROM stdin;
\.


--
-- Data for Name: ecom_product_variants; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".ecom_product_variants (id, product_id, title, sku, barcode, price, inventory_qty, weight, weight_unit, option1, option2, option3, image_url, "position", created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: ecom_products; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".ecom_products (id, name, handle, description, price, sku, inventory_qty, images, status, has_variants, vendor, product_type, tags, metadata, package_id, created_at, updated_at) FROM stdin;
d81ad853-84a8-4760-a5bc-b6449c213f31	Salmon & Sweet Potato — Dog	salmon-sweet-potato-dog	Wild-caught salmon with sweet potato. Rich in Omega-3 for a shiny coat and joint health. Vet-formulated, human-grade ingredients.	4990	HK-DOG-SAL	250	{https://d64gsuwffb70l.cloudfront.net/69f264013864ce664ad6ffcd_1777493644941_eba7f0dc.jpg}	active	f	\N	Dog Food	{bestseller,grain-free,salmon}	{"weight": "3kg", "protein": "32%", "calories": "380 kcal/cup", "life_stage": "Adult"}	\N	2026-04-29 20:16:54.73835+00	2026-04-29 20:16:54.73835+00
fcb4437c-f1b7-4d59-b03c-f90d737d10a6	Free-Range Chicken — Dog	chicken-dog	Slow-cooked free-range chicken with brown rice and garden vegetables. A balanced everyday meal dogs go crazy for.	4490	HK-DOG-CHK	320	{https://d64gsuwffb70l.cloudfront.net/69f264013864ce664ad6ffcd_1777493643813_abea0410.jpg}	active	f	\N	Dog Food	{bestseller,chicken,everyday}	{"weight": "3kg", "protein": "28%", "calories": "360 kcal/cup", "life_stage": "Adult"}	\N	2026-04-29 20:16:54.73835+00	2026-04-29 20:16:54.73835+00
21a86653-0d27-4d28-a273-2ef64785daff	Grass-Fed Beef — Dog	beef-dog	Hearty grass-fed beef with quinoa and carrots. High-protein meal for active dogs.	5290	HK-DOG-BEF	180	{https://d64gsuwffb70l.cloudfront.net/69f264013864ce664ad6ffcd_1777493645694_4a3d9a06.jpg}	active	f	\N	Dog Food	{high-protein,beef,active-dogs}	{"weight": "3kg", "protein": "34%", "calories": "395 kcal/cup", "life_stage": "Adult"}	\N	2026-04-29 20:16:54.73835+00	2026-04-29 20:16:54.73835+00
061e322c-822d-43fd-9735-dddfcc931fe9	Turkey & Pumpkin — Dog	turkey-pumpkin-dog	Lean turkey with pumpkin and blueberries. Easy on sensitive stomachs.	4790	HK-DOG-TRK	200	{https://d64gsuwffb70l.cloudfront.net/69f264013864ce664ad6ffcd_1777493645418_f5e32f4e.jpg}	active	f	\N	Dog Food	{sensitive-stomach,turkey,grain-free}	{"weight": "3kg", "protein": "30%", "calories": "370 kcal/cup", "life_stage": "All Ages"}	\N	2026-04-29 20:16:54.73835+00	2026-04-29 20:16:54.73835+00
4453dfd9-73db-4310-be00-17d9aa3319f6	Wild Salmon Pâté — Cat	salmon-pate-cat	Velvety wild salmon pâté. High-moisture meal that cats love.	3990	HK-CAT-SAL	280	{https://d64gsuwffb70l.cloudfront.net/69f264013864ce664ad6ffcd_1777493726502_3450f24d.png}	active	f	\N	Cat Food	{bestseller,salmon,wet-food}	{"weight": "85g x 12", "protein": "42%", "life_stage": "Adult"}	\N	2026-04-29 20:16:54.73835+00	2026-04-29 20:16:54.73835+00
ae0ef63d-a446-400a-924e-08e10bfff47c	Tuna & Shrimp — Cat	tuna-shrimp-cat	Premium tuna with wild shrimp. A gourmet feast for the discerning cat.	4290	HK-CAT-TUN	240	{https://d64gsuwffb70l.cloudfront.net/69f264013864ce664ad6ffcd_1777493694451_d8d30257.png}	active	f	\N	Cat Food	{gourmet,tuna,wet-food}	{"weight": "85g x 12", "protein": "45%", "life_stage": "Adult"}	\N	2026-04-29 20:16:54.73835+00	2026-04-29 20:16:54.73835+00
bcef10ef-bcdc-4655-abf6-8e1101fb5abf	Free-Range Chicken — Cat	chicken-cat	Tender free-range chicken in savory broth. Everyday nutrition cats adore.	3790	HK-CAT-CHK	310	{https://d64gsuwffb70l.cloudfront.net/69f264013864ce664ad6ffcd_1777493714607_61a0104a.png}	active	f	\N	Cat Food	{everyday,chicken,wet-food}	{"weight": "85g x 12", "protein": "40%", "life_stage": "Adult"}	\N	2026-04-29 20:16:54.73835+00	2026-04-29 20:16:54.73835+00
b9b86690-a1a4-4480-b1b0-4fdadaf73767	Duck & Sweet Potato — Cat	duck-cat	Slow-cooked duck with sweet potato. A novel protein for sensitive cats.	4490	HK-CAT-DCK	160	{https://d64gsuwffb70l.cloudfront.net/69f264013864ce664ad6ffcd_1777493675253_e13df437.png}	active	f	\N	Cat Food	{novel-protein,duck,sensitive}	{"weight": "85g x 12", "protein": "38%", "life_stage": "All Ages"}	\N	2026-04-29 20:16:54.73835+00	2026-04-29 20:16:54.73835+00
\.


--
-- Data for Name: hk_activity_log; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".hk_activity_log (id, staff_email, action, entity_type, entity_id, details, created_at) FROM stdin;
\.


--
-- Data for Name: hk_pets; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".hk_pets (id, customer_id, customer_email, name, pet_type, breed, age_years, weight_kg, activity_level, allergies, health_notes, recommended_product_id, recommended_product_handle, daily_portion_grams, monthly_portions, recommendation_reason, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: hk_staff; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".hk_staff (id, email, name, role, active, created_at) FROM stdin;
803f3df0-f80e-48b0-8ed9-080bf727b7d8	admin@hectorkitchen.com	Justine H.	admin	t	2026-04-29 20:17:10.495951+00
fbc84fc6-5248-4d7a-9686-592ec3a949e6	sales@hectorkitchen.com	Sales Team	sales	t	2026-04-29 20:17:10.495951+00
fa67ecd7-5b22-4dfd-8ce7-9fa642663197	ops@hectorkitchen.com	Ops Team	ops	t	2026-04-29 20:17:10.495951+00
\.


--
-- Data for Name: hk_subscriptions; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo; Owner: -
--

COPY "prj_UBbYe52dnGoo".hk_subscriptions (id, customer_id, customer_email, customer_name, pet_name, pet_type, pet_age, pet_weight_kg, product_id, product_name, plan_interval, quantity, unit_price, total_price, status, next_delivery_date, stripe_subscription_id, shipping_address, notes, created_at, updated_at) FROM stdin;
f031f94f-3d70-40d1-8680-191affabdbe1	\N	marie.dupont@example.com	Marie Dupont	Bella	dog	4	12.5	d81ad853-84a8-4760-a5bc-b6449c213f31	Salmon & Sweet Potato — Dog	monthly	2	4990	7984	active	2026-05-06	\N	\N	\N	2026-04-29 20:17:34.882648+00	2026-04-29 20:17:34.882648+00
18e17890-e882-4d1c-b720-551b25ab5c24	\N	paul.martin@example.com	Paul Martin	Max	dog	7	22.0	fcb4437c-f1b7-4d59-b03c-f90d737d10a6	Free-Range Chicken — Dog	biweekly	1	4490	3592	active	2026-05-02	\N	\N	\N	2026-04-29 20:17:34.882648+00	2026-04-29 20:17:34.882648+00
43d444d5-8865-4fc0-bfef-4d698d934d00	\N	sophie.bernard@example.com	Sophie Bernard	Luna	cat	2	4.2	4453dfd9-73db-4310-be00-17d9aa3319f6	Wild Salmon Pâté — Cat	monthly	3	3990	9576	active	2026-05-11	\N	\N	\N	2026-04-29 20:17:34.882648+00	2026-04-29 20:17:34.882648+00
5aef340d-1dce-4150-84cc-c13962a453e5	\N	lucas.petit@example.com	Lucas Petit	Rocky	dog	3	18.0	21a86653-0d27-4d28-a273-2ef64785daff	Grass-Fed Beef — Dog	monthly	2	5290	8464	paused	\N	\N	\N	\N	2026-04-29 20:17:34.882648+00	2026-04-29 20:17:34.882648+00
1d6adcdd-44df-43de-a6a4-f68fd57c58f8	\N	camille.roux@example.com	Camille Roux	Mochi	cat	5	5.1	ae0ef63d-a446-400a-924e-08e10bfff47c	Tuna & Shrimp — Cat	biweekly	2	4290	6864	active	2026-05-04	\N	\N	\N	2026-04-29 20:17:34.882648+00	2026-04-29 20:17:34.882648+00
3ed46f1a-0c0b-4bb3-b680-99d2ff1a7462	\N	antoine.leroy@example.com	Antoine Leroy	Charlie	dog	1	8.0	061e322c-822d-43fd-9735-dddfcc931fe9	Turkey & Pumpkin — Dog	monthly	1	4790	3832	active	2026-05-17	\N	\N	\N	2026-04-29 20:17:34.882648+00	2026-04-29 20:17:34.882648+00
1ab232ad-a2ad-499b-b3c9-1ca2bf60bf8d	\N	julie.moreau@example.com	Julie Moreau	Simba	cat	8	4.8	b9b86690-a1a4-4480-b1b0-4fdadaf73767	Duck & Sweet Potato — Cat	monthly	2	4490	7184	cancelled	\N	\N	\N	\N	2026-04-29 20:17:34.882648+00	2026-04-29 20:17:34.882648+00
9ad2d5ea-685a-43c9-95ec-ad2b231eda51	\N	thomas.girard@example.com	Thomas Girard	Daisy	dog	6	14.5	fcb4437c-f1b7-4d59-b03c-f90d737d10a6	Free-Range Chicken — Dog	weekly	1	4490	1797	active	2026-05-01	\N	\N	\N	2026-04-29 20:17:34.882648+00	2026-04-29 20:17:34.882648+00
838faae4-d002-481c-9ccd-f206bf4e5aad	\N	emma.fontaine@example.com	Emma Fontaine	Oliver	cat	3	4.5	bcef10ef-bcdc-4655-abf6-8e1101fb5abf	Free-Range Chicken — Cat	monthly	2	3790	6064	active	2026-05-08	\N	\N	\N	2026-04-29 20:17:34.882648+00	2026-04-29 20:17:34.882648+00
\.


--
-- Data for Name: identities; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

COPY "prj_UBbYe52dnGoo_auth".identities (id, user_id, provider, identity_data, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

COPY "prj_UBbYe52dnGoo_auth".users (id, email, encrypted_password, email_confirmed_at, phone, created_at, updated_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, is_anonymous, phone_confirmed_at, confirmation_token, confirmation_sent_at, recovery_token, recovery_sent_at) FROM stdin;
\.


--
-- Data for Name: buckets; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

COPY "prj_UBbYe52dnGoo_storage".buckets (id, name, public, created_at, updated_at, file_size_limit, allowed_mime_types) FROM stdin;
\.


--
-- Data for Name: objects; Type: TABLE DATA; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

COPY "prj_UBbYe52dnGoo_storage".objects (id, bucket_id, name, owner, created_at, updated_at, last_accessed_at, metadata, path_tokens, version) FROM stdin;
\.


--
-- Name: crm_appointments crm_appointments_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_appointments
    ADD CONSTRAINT crm_appointments_pkey PRIMARY KEY (id);


--
-- Name: crm_availability crm_availability_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_availability
    ADD CONSTRAINT crm_availability_pkey PRIMARY KEY (id);


--
-- Name: crm_calendar_members crm_calendar_members_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_calendar_members
    ADD CONSTRAINT crm_calendar_members_pkey PRIMARY KEY (id);


--
-- Name: crm_calendars crm_calendars_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_calendars
    ADD CONSTRAINT crm_calendars_pkey PRIMARY KEY (id);


--
-- Name: crm_calendly_connections crm_calendly_connections_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_calendly_connections
    ADD CONSTRAINT crm_calendly_connections_pkey PRIMARY KEY (id);


--
-- Name: crm_campaigns crm_campaigns_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_campaigns
    ADD CONSTRAINT crm_campaigns_pkey PRIMARY KEY (id);


--
-- Name: crm_contact_lists crm_contact_lists_contact_id_list_id_key; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_contact_lists
    ADD CONSTRAINT crm_contact_lists_contact_id_list_id_key UNIQUE (contact_id, list_id);


--
-- Name: crm_contact_lists crm_contact_lists_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_contact_lists
    ADD CONSTRAINT crm_contact_lists_pkey PRIMARY KEY (id);


--
-- Name: crm_contacts crm_contacts_email_key; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_contacts
    ADD CONSTRAINT crm_contacts_email_key UNIQUE (email);


--
-- Name: crm_contacts crm_contacts_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_contacts
    ADD CONSTRAINT crm_contacts_pkey PRIMARY KEY (id);


--
-- Name: crm_events crm_events_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_events
    ADD CONSTRAINT crm_events_pkey PRIMARY KEY (id);


--
-- Name: crm_flow_logs crm_flow_logs_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_flow_logs
    ADD CONSTRAINT crm_flow_logs_pkey PRIMARY KEY (id);


--
-- Name: crm_flow_steps crm_flow_steps_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_flow_steps
    ADD CONSTRAINT crm_flow_steps_pkey PRIMARY KEY (id);


--
-- Name: crm_flows crm_flows_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_flows
    ADD CONSTRAINT crm_flows_pkey PRIMARY KEY (id);


--
-- Name: crm_lists crm_lists_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_lists
    ADD CONSTRAINT crm_lists_pkey PRIMARY KEY (id);


--
-- Name: ecom_collections ecom_collections_handle_key; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_collections
    ADD CONSTRAINT ecom_collections_handle_key UNIQUE (handle);


--
-- Name: ecom_collections ecom_collections_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_collections
    ADD CONSTRAINT ecom_collections_pkey PRIMARY KEY (id);


--
-- Name: ecom_customers ecom_customers_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_customers
    ADD CONSTRAINT ecom_customers_pkey PRIMARY KEY (id);


--
-- Name: ecom_order_items ecom_order_items_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_order_items
    ADD CONSTRAINT ecom_order_items_pkey PRIMARY KEY (id);


--
-- Name: ecom_orders ecom_orders_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_orders
    ADD CONSTRAINT ecom_orders_pkey PRIMARY KEY (id);


--
-- Name: ecom_packages ecom_packages_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_packages
    ADD CONSTRAINT ecom_packages_pkey PRIMARY KEY (id);


--
-- Name: ecom_product_collections ecom_product_collections_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_product_collections
    ADD CONSTRAINT ecom_product_collections_pkey PRIMARY KEY (id);


--
-- Name: ecom_product_collections ecom_product_collections_product_id_collection_id_key; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_product_collections
    ADD CONSTRAINT ecom_product_collections_product_id_collection_id_key UNIQUE (product_id, collection_id);


--
-- Name: ecom_product_options ecom_product_options_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_product_options
    ADD CONSTRAINT ecom_product_options_pkey PRIMARY KEY (id);


--
-- Name: ecom_product_variants ecom_product_variants_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_product_variants
    ADD CONSTRAINT ecom_product_variants_pkey PRIMARY KEY (id);


--
-- Name: ecom_products ecom_products_handle_key; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_products
    ADD CONSTRAINT ecom_products_handle_key UNIQUE (handle);


--
-- Name: ecom_products ecom_products_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_products
    ADD CONSTRAINT ecom_products_pkey PRIMARY KEY (id);


--
-- Name: hk_activity_log hk_activity_log_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".hk_activity_log
    ADD CONSTRAINT hk_activity_log_pkey PRIMARY KEY (id);


--
-- Name: hk_pets hk_pets_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".hk_pets
    ADD CONSTRAINT hk_pets_pkey PRIMARY KEY (id);


--
-- Name: hk_staff hk_staff_email_key; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".hk_staff
    ADD CONSTRAINT hk_staff_email_key UNIQUE (email);


--
-- Name: hk_staff hk_staff_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".hk_staff
    ADD CONSTRAINT hk_staff_pkey PRIMARY KEY (id);


--
-- Name: hk_subscriptions hk_subscriptions_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".hk_subscriptions
    ADD CONSTRAINT hk_subscriptions_pkey PRIMARY KEY (id);


--
-- Name: identities identities_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo_auth".identities
    ADD CONSTRAINT identities_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo_auth".users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo_auth".users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: buckets buckets_name_key; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo_storage".buckets
    ADD CONSTRAINT buckets_name_key UNIQUE (name);


--
-- Name: buckets buckets_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo_storage".buckets
    ADD CONSTRAINT buckets_pkey PRIMARY KEY (id);


--
-- Name: objects objects_bucket_id_name_key; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo_storage".objects
    ADD CONSTRAINT objects_bucket_id_name_key UNIQUE (bucket_id, name);


--
-- Name: objects objects_pkey; Type: CONSTRAINT; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo_storage".objects
    ADD CONSTRAINT objects_pkey PRIMARY KEY (id);


--
-- Name: crm_calendar_members_calendar_user_unique; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE UNIQUE INDEX crm_calendar_members_calendar_user_unique ON "prj_UBbYe52dnGoo".crm_calendar_members USING btree (calendar_id, user_id);


--
-- Name: crm_calendars_slug_unique; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE UNIQUE INDEX crm_calendars_slug_unique ON "prj_UBbYe52dnGoo".crm_calendars USING btree (slug) WHERE (slug IS NOT NULL);


--
-- Name: crm_calendly_connections_user_uri_unique; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE UNIQUE INDEX crm_calendly_connections_user_uri_unique ON "prj_UBbYe52dnGoo".crm_calendly_connections USING btree (user_id, calendly_user_uri);


--
-- Name: idx_crm_appointments_assigned_user_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_appointments_assigned_user_id ON "prj_UBbYe52dnGoo".crm_appointments USING btree (assigned_user_id);


--
-- Name: idx_crm_appointments_calendar_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_appointments_calendar_id ON "prj_UBbYe52dnGoo".crm_appointments USING btree (calendar_id);


--
-- Name: idx_crm_appointments_contact_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_appointments_contact_id ON "prj_UBbYe52dnGoo".crm_appointments USING btree (contact_id);


--
-- Name: idx_crm_appointments_starts_at; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_appointments_starts_at ON "prj_UBbYe52dnGoo".crm_appointments USING btree (starts_at);


--
-- Name: idx_crm_appointments_status; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_appointments_status ON "prj_UBbYe52dnGoo".crm_appointments USING btree (status);


--
-- Name: idx_crm_availability_calendar_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_availability_calendar_id ON "prj_UBbYe52dnGoo".crm_availability USING btree (calendar_id);


--
-- Name: idx_crm_calendar_members_calendar_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_calendar_members_calendar_id ON "prj_UBbYe52dnGoo".crm_calendar_members USING btree (calendar_id);


--
-- Name: idx_crm_calendar_members_user_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_calendar_members_user_id ON "prj_UBbYe52dnGoo".crm_calendar_members USING btree (user_id);


--
-- Name: idx_crm_calendars_calendly_connection; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_calendars_calendly_connection ON "prj_UBbYe52dnGoo".crm_calendars USING btree (calendly_connection_id) WHERE (calendly_connection_id IS NOT NULL);


--
-- Name: idx_crm_calendars_is_active; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_calendars_is_active ON "prj_UBbYe52dnGoo".crm_calendars USING btree (is_active);


--
-- Name: idx_crm_calendars_owner_user_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_calendars_owner_user_id ON "prj_UBbYe52dnGoo".crm_calendars USING btree (owner_user_id);


--
-- Name: idx_crm_calendly_connections_user_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_calendly_connections_user_id ON "prj_UBbYe52dnGoo".crm_calendly_connections USING btree (user_id);


--
-- Name: idx_crm_campaigns_created_at; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_campaigns_created_at ON "prj_UBbYe52dnGoo".crm_campaigns USING btree (created_at);


--
-- Name: idx_crm_campaigns_status; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_campaigns_status ON "prj_UBbYe52dnGoo".crm_campaigns USING btree (status);


--
-- Name: idx_crm_contact_lists_contact_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_contact_lists_contact_id ON "prj_UBbYe52dnGoo".crm_contact_lists USING btree (contact_id);


--
-- Name: idx_crm_contact_lists_list_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_contact_lists_list_id ON "prj_UBbYe52dnGoo".crm_contact_lists USING btree (list_id);


--
-- Name: idx_crm_contacts_created_at; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_contacts_created_at ON "prj_UBbYe52dnGoo".crm_contacts USING btree (created_at);


--
-- Name: idx_crm_contacts_email; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE UNIQUE INDEX idx_crm_contacts_email ON "prj_UBbYe52dnGoo".crm_contacts USING btree (email);


--
-- Name: idx_crm_contacts_source; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_contacts_source ON "prj_UBbYe52dnGoo".crm_contacts USING btree (source);


--
-- Name: idx_crm_contacts_subscribed; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_contacts_subscribed ON "prj_UBbYe52dnGoo".crm_contacts USING btree (subscribed);


--
-- Name: idx_crm_contacts_tags; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_contacts_tags ON "prj_UBbYe52dnGoo".crm_contacts USING gin (tags);


--
-- Name: idx_crm_events_campaign_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_events_campaign_id ON "prj_UBbYe52dnGoo".crm_events USING btree (campaign_id);


--
-- Name: idx_crm_events_contact_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_events_contact_id ON "prj_UBbYe52dnGoo".crm_events USING btree (contact_id);


--
-- Name: idx_crm_events_created_at; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_events_created_at ON "prj_UBbYe52dnGoo".crm_events USING btree (created_at);


--
-- Name: idx_crm_events_event_type; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_events_event_type ON "prj_UBbYe52dnGoo".crm_events USING btree (event_type);


--
-- Name: idx_crm_flow_logs_contact_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_flow_logs_contact_id ON "prj_UBbYe52dnGoo".crm_flow_logs USING btree (contact_id);


--
-- Name: idx_crm_flow_logs_created_at; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_flow_logs_created_at ON "prj_UBbYe52dnGoo".crm_flow_logs USING btree (created_at);


--
-- Name: idx_crm_flow_logs_flow_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_flow_logs_flow_id ON "prj_UBbYe52dnGoo".crm_flow_logs USING btree (flow_id);


--
-- Name: idx_crm_flow_steps_flow_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_flow_steps_flow_id ON "prj_UBbYe52dnGoo".crm_flow_steps USING btree (flow_id);


--
-- Name: idx_crm_flows_is_active; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_flows_is_active ON "prj_UBbYe52dnGoo".crm_flows USING btree (is_active);


--
-- Name: idx_crm_flows_trigger_type; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_crm_flows_trigger_type ON "prj_UBbYe52dnGoo".crm_flows USING btree (trigger_type);


--
-- Name: idx_ecom_collections_handle; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_collections_handle ON "prj_UBbYe52dnGoo".ecom_collections USING btree (handle);


--
-- Name: idx_ecom_collections_is_visible; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_collections_is_visible ON "prj_UBbYe52dnGoo".ecom_collections USING btree (is_visible);


--
-- Name: idx_ecom_customers_email; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_customers_email ON "prj_UBbYe52dnGoo".ecom_customers USING btree (email);


--
-- Name: idx_ecom_customers_stripe_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_customers_stripe_id ON "prj_UBbYe52dnGoo".ecom_customers USING btree (stripe_customer_id);


--
-- Name: idx_ecom_order_items_order_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_order_items_order_id ON "prj_UBbYe52dnGoo".ecom_order_items USING btree (order_id);


--
-- Name: idx_ecom_order_items_variant_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_order_items_variant_id ON "prj_UBbYe52dnGoo".ecom_order_items USING btree (variant_id);


--
-- Name: idx_ecom_orders_created_at; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_orders_created_at ON "prj_UBbYe52dnGoo".ecom_orders USING btree (created_at);


--
-- Name: idx_ecom_orders_customer_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_orders_customer_id ON "prj_UBbYe52dnGoo".ecom_orders USING btree (customer_id);


--
-- Name: idx_ecom_orders_status; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_orders_status ON "prj_UBbYe52dnGoo".ecom_orders USING btree (status);


--
-- Name: idx_ecom_packages_is_default; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_packages_is_default ON "prj_UBbYe52dnGoo".ecom_packages USING btree (is_default);


--
-- Name: idx_ecom_packages_type; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_packages_type ON "prj_UBbYe52dnGoo".ecom_packages USING btree (type);


--
-- Name: idx_ecom_product_collections_collection_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_product_collections_collection_id ON "prj_UBbYe52dnGoo".ecom_product_collections USING btree (collection_id);


--
-- Name: idx_ecom_product_collections_product_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_product_collections_product_id ON "prj_UBbYe52dnGoo".ecom_product_collections USING btree (product_id);


--
-- Name: idx_ecom_product_options_product_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_product_options_product_id ON "prj_UBbYe52dnGoo".ecom_product_options USING btree (product_id);


--
-- Name: idx_ecom_product_variants_product_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_product_variants_product_id ON "prj_UBbYe52dnGoo".ecom_product_variants USING btree (product_id);


--
-- Name: idx_ecom_product_variants_sku; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_product_variants_sku ON "prj_UBbYe52dnGoo".ecom_product_variants USING btree (sku);


--
-- Name: idx_ecom_products_handle; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_products_handle ON "prj_UBbYe52dnGoo".ecom_products USING btree (handle);


--
-- Name: idx_ecom_products_has_variants; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_products_has_variants ON "prj_UBbYe52dnGoo".ecom_products USING btree (has_variants);


--
-- Name: idx_ecom_products_package_id; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_products_package_id ON "prj_UBbYe52dnGoo".ecom_products USING btree (package_id);


--
-- Name: idx_ecom_products_status; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_ecom_products_status ON "prj_UBbYe52dnGoo".ecom_products USING btree (status);


--
-- Name: idx_hk_pets_customer_email; Type: INDEX; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE INDEX idx_hk_pets_customer_email ON "prj_UBbYe52dnGoo".hk_pets USING btree (customer_email);


--
-- Name: idx_identities_user_id; Type: INDEX; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE INDEX idx_identities_user_id ON "prj_UBbYe52dnGoo_auth".identities USING btree (user_id);


--
-- Name: crm_appointments crm_appointments_calendar_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_appointments
    ADD CONSTRAINT crm_appointments_calendar_id_fkey FOREIGN KEY (calendar_id) REFERENCES "prj_UBbYe52dnGoo".crm_calendars(id) ON DELETE CASCADE;


--
-- Name: crm_appointments crm_appointments_contact_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_appointments
    ADD CONSTRAINT crm_appointments_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES "prj_UBbYe52dnGoo".crm_contacts(id) ON DELETE SET NULL;


--
-- Name: crm_availability crm_availability_calendar_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_availability
    ADD CONSTRAINT crm_availability_calendar_id_fkey FOREIGN KEY (calendar_id) REFERENCES "prj_UBbYe52dnGoo".crm_calendars(id) ON DELETE CASCADE;


--
-- Name: crm_calendar_members crm_calendar_members_calendar_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_calendar_members
    ADD CONSTRAINT crm_calendar_members_calendar_id_fkey FOREIGN KEY (calendar_id) REFERENCES "prj_UBbYe52dnGoo".crm_calendars(id) ON DELETE CASCADE;


--
-- Name: crm_calendars crm_calendars_calendly_connection_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_calendars
    ADD CONSTRAINT crm_calendars_calendly_connection_id_fkey FOREIGN KEY (calendly_connection_id) REFERENCES "prj_UBbYe52dnGoo".crm_calendly_connections(id) ON DELETE SET NULL;


--
-- Name: crm_campaigns crm_campaigns_list_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_campaigns
    ADD CONSTRAINT crm_campaigns_list_id_fkey FOREIGN KEY (list_id) REFERENCES "prj_UBbYe52dnGoo".crm_lists(id) ON DELETE SET NULL;


--
-- Name: crm_contact_lists crm_contact_lists_contact_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_contact_lists
    ADD CONSTRAINT crm_contact_lists_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES "prj_UBbYe52dnGoo".crm_contacts(id) ON DELETE CASCADE;


--
-- Name: crm_contact_lists crm_contact_lists_list_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_contact_lists
    ADD CONSTRAINT crm_contact_lists_list_id_fkey FOREIGN KEY (list_id) REFERENCES "prj_UBbYe52dnGoo".crm_lists(id) ON DELETE CASCADE;


--
-- Name: crm_events crm_events_campaign_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_events
    ADD CONSTRAINT crm_events_campaign_id_fkey FOREIGN KEY (campaign_id) REFERENCES "prj_UBbYe52dnGoo".crm_campaigns(id) ON DELETE CASCADE;


--
-- Name: crm_events crm_events_contact_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_events
    ADD CONSTRAINT crm_events_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES "prj_UBbYe52dnGoo".crm_contacts(id) ON DELETE CASCADE;


--
-- Name: crm_flow_logs crm_flow_logs_contact_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_flow_logs
    ADD CONSTRAINT crm_flow_logs_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES "prj_UBbYe52dnGoo".crm_contacts(id) ON DELETE CASCADE;


--
-- Name: crm_flow_logs crm_flow_logs_flow_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_flow_logs
    ADD CONSTRAINT crm_flow_logs_flow_id_fkey FOREIGN KEY (flow_id) REFERENCES "prj_UBbYe52dnGoo".crm_flows(id) ON DELETE CASCADE;


--
-- Name: crm_flow_logs crm_flow_logs_step_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_flow_logs
    ADD CONSTRAINT crm_flow_logs_step_id_fkey FOREIGN KEY (step_id) REFERENCES "prj_UBbYe52dnGoo".crm_flow_steps(id) ON DELETE SET NULL;


--
-- Name: crm_flow_steps crm_flow_steps_flow_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".crm_flow_steps
    ADD CONSTRAINT crm_flow_steps_flow_id_fkey FOREIGN KEY (flow_id) REFERENCES "prj_UBbYe52dnGoo".crm_flows(id) ON DELETE CASCADE;


--
-- Name: ecom_order_items ecom_order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_order_items
    ADD CONSTRAINT ecom_order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES "prj_UBbYe52dnGoo".ecom_orders(id) ON DELETE CASCADE;


--
-- Name: ecom_order_items ecom_order_items_product_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_order_items
    ADD CONSTRAINT ecom_order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES "prj_UBbYe52dnGoo".ecom_products(id) ON DELETE SET NULL;


--
-- Name: ecom_order_items ecom_order_items_variant_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_order_items
    ADD CONSTRAINT ecom_order_items_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES "prj_UBbYe52dnGoo".ecom_product_variants(id) ON DELETE SET NULL;


--
-- Name: ecom_orders ecom_orders_customer_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_orders
    ADD CONSTRAINT ecom_orders_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES "prj_UBbYe52dnGoo".ecom_customers(id);


--
-- Name: ecom_product_collections ecom_product_collections_collection_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_product_collections
    ADD CONSTRAINT ecom_product_collections_collection_id_fkey FOREIGN KEY (collection_id) REFERENCES "prj_UBbYe52dnGoo".ecom_collections(id) ON DELETE CASCADE;


--
-- Name: ecom_product_collections ecom_product_collections_product_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_product_collections
    ADD CONSTRAINT ecom_product_collections_product_id_fkey FOREIGN KEY (product_id) REFERENCES "prj_UBbYe52dnGoo".ecom_products(id) ON DELETE CASCADE;


--
-- Name: ecom_product_options ecom_product_options_product_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_product_options
    ADD CONSTRAINT ecom_product_options_product_id_fkey FOREIGN KEY (product_id) REFERENCES "prj_UBbYe52dnGoo".ecom_products(id) ON DELETE CASCADE;


--
-- Name: ecom_product_variants ecom_product_variants_product_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_product_variants
    ADD CONSTRAINT ecom_product_variants_product_id_fkey FOREIGN KEY (product_id) REFERENCES "prj_UBbYe52dnGoo".ecom_products(id) ON DELETE CASCADE;


--
-- Name: ecom_products ecom_products_package_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".ecom_products
    ADD CONSTRAINT ecom_products_package_id_fkey FOREIGN KEY (package_id) REFERENCES "prj_UBbYe52dnGoo".ecom_packages(id) ON DELETE SET NULL;


--
-- Name: hk_pets hk_pets_customer_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".hk_pets
    ADD CONSTRAINT hk_pets_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES "prj_UBbYe52dnGoo".ecom_customers(id);


--
-- Name: hk_pets hk_pets_recommended_product_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".hk_pets
    ADD CONSTRAINT hk_pets_recommended_product_id_fkey FOREIGN KEY (recommended_product_id) REFERENCES "prj_UBbYe52dnGoo".ecom_products(id);


--
-- Name: hk_subscriptions hk_subscriptions_customer_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".hk_subscriptions
    ADD CONSTRAINT hk_subscriptions_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES "prj_UBbYe52dnGoo".ecom_customers(id);


--
-- Name: hk_subscriptions hk_subscriptions_product_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo".hk_subscriptions
    ADD CONSTRAINT hk_subscriptions_product_id_fkey FOREIGN KEY (product_id) REFERENCES "prj_UBbYe52dnGoo".ecom_products(id);


--
-- Name: identities identities_user_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo_auth".identities
    ADD CONSTRAINT identities_user_id_fkey FOREIGN KEY (user_id) REFERENCES "prj_UBbYe52dnGoo_auth".users(id) ON DELETE CASCADE;


--
-- Name: objects objects_bucket_id_fkey; Type: FK CONSTRAINT; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

ALTER TABLE ONLY "prj_UBbYe52dnGoo_storage".objects
    ADD CONSTRAINT objects_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES "prj_UBbYe52dnGoo_storage".buckets(id) ON DELETE CASCADE;


--
-- Name: crm_appointments CRM appointments deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM appointments deletable" ON "prj_UBbYe52dnGoo".crm_appointments FOR DELETE USING (true);


--
-- Name: crm_appointments CRM appointments insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM appointments insertable" ON "prj_UBbYe52dnGoo".crm_appointments FOR INSERT WITH CHECK (true);


--
-- Name: crm_appointments CRM appointments readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM appointments readable" ON "prj_UBbYe52dnGoo".crm_appointments FOR SELECT USING (true);


--
-- Name: crm_appointments CRM appointments updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM appointments updatable" ON "prj_UBbYe52dnGoo".crm_appointments FOR UPDATE USING (true);


--
-- Name: crm_availability CRM availability deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM availability deletable" ON "prj_UBbYe52dnGoo".crm_availability FOR DELETE USING (true);


--
-- Name: crm_availability CRM availability insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM availability insertable" ON "prj_UBbYe52dnGoo".crm_availability FOR INSERT WITH CHECK (true);


--
-- Name: crm_availability CRM availability readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM availability readable" ON "prj_UBbYe52dnGoo".crm_availability FOR SELECT USING (true);


--
-- Name: crm_availability CRM availability updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM availability updatable" ON "prj_UBbYe52dnGoo".crm_availability FOR UPDATE USING (true);


--
-- Name: crm_calendar_members CRM calendar members deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM calendar members deletable" ON "prj_UBbYe52dnGoo".crm_calendar_members FOR DELETE USING (true);


--
-- Name: crm_calendar_members CRM calendar members insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM calendar members insertable" ON "prj_UBbYe52dnGoo".crm_calendar_members FOR INSERT WITH CHECK (true);


--
-- Name: crm_calendar_members CRM calendar members readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM calendar members readable" ON "prj_UBbYe52dnGoo".crm_calendar_members FOR SELECT USING (true);


--
-- Name: crm_calendar_members CRM calendar members updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM calendar members updatable" ON "prj_UBbYe52dnGoo".crm_calendar_members FOR UPDATE USING (true);


--
-- Name: crm_calendars CRM calendars deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM calendars deletable" ON "prj_UBbYe52dnGoo".crm_calendars FOR DELETE USING (true);


--
-- Name: crm_calendars CRM calendars insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM calendars insertable" ON "prj_UBbYe52dnGoo".crm_calendars FOR INSERT WITH CHECK (true);


--
-- Name: crm_calendars CRM calendars readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM calendars readable" ON "prj_UBbYe52dnGoo".crm_calendars FOR SELECT USING (true);


--
-- Name: crm_calendars CRM calendars updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM calendars updatable" ON "prj_UBbYe52dnGoo".crm_calendars FOR UPDATE USING (true);


--
-- Name: crm_campaigns CRM campaigns deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM campaigns deletable" ON "prj_UBbYe52dnGoo".crm_campaigns FOR DELETE USING (true);


--
-- Name: crm_campaigns CRM campaigns insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM campaigns insertable" ON "prj_UBbYe52dnGoo".crm_campaigns FOR INSERT WITH CHECK (true);


--
-- Name: crm_campaigns CRM campaigns readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM campaigns readable" ON "prj_UBbYe52dnGoo".crm_campaigns FOR SELECT USING (true);


--
-- Name: crm_campaigns CRM campaigns updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM campaigns updatable" ON "prj_UBbYe52dnGoo".crm_campaigns FOR UPDATE USING (true);


--
-- Name: crm_contact_lists CRM contact lists deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM contact lists deletable" ON "prj_UBbYe52dnGoo".crm_contact_lists FOR DELETE USING (true);


--
-- Name: crm_contact_lists CRM contact lists insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM contact lists insertable" ON "prj_UBbYe52dnGoo".crm_contact_lists FOR INSERT WITH CHECK (true);


--
-- Name: crm_contact_lists CRM contact lists readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM contact lists readable" ON "prj_UBbYe52dnGoo".crm_contact_lists FOR SELECT USING (true);


--
-- Name: crm_contacts CRM contacts deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM contacts deletable" ON "prj_UBbYe52dnGoo".crm_contacts FOR DELETE USING (true);


--
-- Name: crm_contacts CRM contacts insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM contacts insertable" ON "prj_UBbYe52dnGoo".crm_contacts FOR INSERT WITH CHECK (true);


--
-- Name: crm_contacts CRM contacts readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM contacts readable" ON "prj_UBbYe52dnGoo".crm_contacts FOR SELECT USING (true);


--
-- Name: crm_contacts CRM contacts updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM contacts updatable" ON "prj_UBbYe52dnGoo".crm_contacts FOR UPDATE USING (true);


--
-- Name: crm_events CRM events insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM events insertable" ON "prj_UBbYe52dnGoo".crm_events FOR INSERT WITH CHECK (true);


--
-- Name: crm_events CRM events readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM events readable" ON "prj_UBbYe52dnGoo".crm_events FOR SELECT USING (true);


--
-- Name: crm_flow_logs CRM flow logs insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM flow logs insertable" ON "prj_UBbYe52dnGoo".crm_flow_logs FOR INSERT WITH CHECK (true);


--
-- Name: crm_flow_logs CRM flow logs readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM flow logs readable" ON "prj_UBbYe52dnGoo".crm_flow_logs FOR SELECT USING (true);


--
-- Name: crm_flow_steps CRM flow steps deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM flow steps deletable" ON "prj_UBbYe52dnGoo".crm_flow_steps FOR DELETE USING (true);


--
-- Name: crm_flow_steps CRM flow steps insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM flow steps insertable" ON "prj_UBbYe52dnGoo".crm_flow_steps FOR INSERT WITH CHECK (true);


--
-- Name: crm_flow_steps CRM flow steps readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM flow steps readable" ON "prj_UBbYe52dnGoo".crm_flow_steps FOR SELECT USING (true);


--
-- Name: crm_flow_steps CRM flow steps updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM flow steps updatable" ON "prj_UBbYe52dnGoo".crm_flow_steps FOR UPDATE USING (true);


--
-- Name: crm_flows CRM flows deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM flows deletable" ON "prj_UBbYe52dnGoo".crm_flows FOR DELETE USING (true);


--
-- Name: crm_flows CRM flows insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM flows insertable" ON "prj_UBbYe52dnGoo".crm_flows FOR INSERT WITH CHECK (true);


--
-- Name: crm_flows CRM flows readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM flows readable" ON "prj_UBbYe52dnGoo".crm_flows FOR SELECT USING (true);


--
-- Name: crm_flows CRM flows updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM flows updatable" ON "prj_UBbYe52dnGoo".crm_flows FOR UPDATE USING (true);


--
-- Name: crm_lists CRM lists deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM lists deletable" ON "prj_UBbYe52dnGoo".crm_lists FOR DELETE USING (true);


--
-- Name: crm_lists CRM lists insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM lists insertable" ON "prj_UBbYe52dnGoo".crm_lists FOR INSERT WITH CHECK (true);


--
-- Name: crm_lists CRM lists readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM lists readable" ON "prj_UBbYe52dnGoo".crm_lists FOR SELECT USING (true);


--
-- Name: crm_lists CRM lists updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "CRM lists updatable" ON "prj_UBbYe52dnGoo".crm_lists FOR UPDATE USING (true);


--
-- Name: crm_calendly_connections Calendly connections service only; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Calendly connections service only" ON "prj_UBbYe52dnGoo".crm_calendly_connections USING (false) WITH CHECK (false);


--
-- Name: ecom_collections Collections deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Collections deletable" ON "prj_UBbYe52dnGoo".ecom_collections FOR DELETE USING (true);


--
-- Name: ecom_collections Collections insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Collections insertable" ON "prj_UBbYe52dnGoo".ecom_collections FOR INSERT WITH CHECK (true);


--
-- Name: ecom_collections Collections readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Collections readable" ON "prj_UBbYe52dnGoo".ecom_collections FOR SELECT USING (true);


--
-- Name: ecom_collections Collections updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Collections updatable" ON "prj_UBbYe52dnGoo".ecom_collections FOR UPDATE USING (true);


--
-- Name: ecom_customers Customers insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Customers insertable" ON "prj_UBbYe52dnGoo".ecom_customers FOR INSERT WITH CHECK (true);


--
-- Name: ecom_customers Customers readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Customers readable" ON "prj_UBbYe52dnGoo".ecom_customers FOR SELECT USING (true);


--
-- Name: ecom_customers Customers updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Customers updatable" ON "prj_UBbYe52dnGoo".ecom_customers FOR UPDATE USING (true);


--
-- Name: ecom_order_items Order items insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Order items insertable" ON "prj_UBbYe52dnGoo".ecom_order_items FOR INSERT WITH CHECK (true);


--
-- Name: ecom_order_items Order items readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Order items readable" ON "prj_UBbYe52dnGoo".ecom_order_items FOR SELECT USING (true);


--
-- Name: ecom_orders Orders insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Orders insertable" ON "prj_UBbYe52dnGoo".ecom_orders FOR INSERT WITH CHECK (true);


--
-- Name: ecom_orders Orders readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Orders readable" ON "prj_UBbYe52dnGoo".ecom_orders FOR SELECT USING (true);


--
-- Name: ecom_orders Orders updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Orders updatable" ON "prj_UBbYe52dnGoo".ecom_orders FOR UPDATE USING (true);


--
-- Name: ecom_packages Packages deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Packages deletable" ON "prj_UBbYe52dnGoo".ecom_packages FOR DELETE USING (true);


--
-- Name: ecom_packages Packages insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Packages insertable" ON "prj_UBbYe52dnGoo".ecom_packages FOR INSERT WITH CHECK (true);


--
-- Name: ecom_packages Packages readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Packages readable" ON "prj_UBbYe52dnGoo".ecom_packages FOR SELECT USING (true);


--
-- Name: ecom_packages Packages updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Packages updatable" ON "prj_UBbYe52dnGoo".ecom_packages FOR UPDATE USING (true);


--
-- Name: ecom_product_collections Product collections deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Product collections deletable" ON "prj_UBbYe52dnGoo".ecom_product_collections FOR DELETE USING (true);


--
-- Name: ecom_product_collections Product collections insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Product collections insertable" ON "prj_UBbYe52dnGoo".ecom_product_collections FOR INSERT WITH CHECK (true);


--
-- Name: ecom_product_collections Product collections readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Product collections readable" ON "prj_UBbYe52dnGoo".ecom_product_collections FOR SELECT USING (true);


--
-- Name: ecom_product_options Product options deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Product options deletable" ON "prj_UBbYe52dnGoo".ecom_product_options FOR DELETE USING (true);


--
-- Name: ecom_product_options Product options insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Product options insertable" ON "prj_UBbYe52dnGoo".ecom_product_options FOR INSERT WITH CHECK (true);


--
-- Name: ecom_product_options Product options readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Product options readable" ON "prj_UBbYe52dnGoo".ecom_product_options FOR SELECT USING (true);


--
-- Name: ecom_product_options Product options updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Product options updatable" ON "prj_UBbYe52dnGoo".ecom_product_options FOR UPDATE USING (true);


--
-- Name: ecom_products Products are deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Products are deletable" ON "prj_UBbYe52dnGoo".ecom_products FOR DELETE USING (true);


--
-- Name: ecom_products Products are insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Products are insertable" ON "prj_UBbYe52dnGoo".ecom_products FOR INSERT WITH CHECK (true);


--
-- Name: ecom_products Products are updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Products are updatable" ON "prj_UBbYe52dnGoo".ecom_products FOR UPDATE USING (true);


--
-- Name: ecom_products Products are viewable by everyone; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Products are viewable by everyone" ON "prj_UBbYe52dnGoo".ecom_products FOR SELECT USING (true);


--
-- Name: ecom_product_variants Variants deletable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Variants deletable" ON "prj_UBbYe52dnGoo".ecom_product_variants FOR DELETE USING (true);


--
-- Name: ecom_product_variants Variants insertable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Variants insertable" ON "prj_UBbYe52dnGoo".ecom_product_variants FOR INSERT WITH CHECK (true);


--
-- Name: ecom_product_variants Variants readable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Variants readable" ON "prj_UBbYe52dnGoo".ecom_product_variants FOR SELECT USING (true);


--
-- Name: ecom_product_variants Variants updatable; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY "Variants updatable" ON "prj_UBbYe52dnGoo".ecom_product_variants FOR UPDATE USING (true);


--
-- Name: crm_appointments; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".crm_appointments ENABLE ROW LEVEL SECURITY;

--
-- Name: crm_availability; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".crm_availability ENABLE ROW LEVEL SECURITY;

--
-- Name: crm_calendar_members; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".crm_calendar_members ENABLE ROW LEVEL SECURITY;

--
-- Name: crm_calendars; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".crm_calendars ENABLE ROW LEVEL SECURITY;

--
-- Name: crm_calendly_connections; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".crm_calendly_connections ENABLE ROW LEVEL SECURITY;

--
-- Name: crm_campaigns; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".crm_campaigns ENABLE ROW LEVEL SECURITY;

--
-- Name: crm_contact_lists; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".crm_contact_lists ENABLE ROW LEVEL SECURITY;

--
-- Name: crm_contacts; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".crm_contacts ENABLE ROW LEVEL SECURITY;

--
-- Name: crm_events; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".crm_events ENABLE ROW LEVEL SECURITY;

--
-- Name: crm_flow_logs; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".crm_flow_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: crm_flow_steps; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".crm_flow_steps ENABLE ROW LEVEL SECURITY;

--
-- Name: crm_flows; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".crm_flows ENABLE ROW LEVEL SECURITY;

--
-- Name: crm_lists; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".crm_lists ENABLE ROW LEVEL SECURITY;

--
-- Name: ecom_collections; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".ecom_collections ENABLE ROW LEVEL SECURITY;

--
-- Name: ecom_customers; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".ecom_customers ENABLE ROW LEVEL SECURITY;

--
-- Name: ecom_order_items; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".ecom_order_items ENABLE ROW LEVEL SECURITY;

--
-- Name: ecom_orders; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".ecom_orders ENABLE ROW LEVEL SECURITY;

--
-- Name: ecom_packages; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".ecom_packages ENABLE ROW LEVEL SECURITY;

--
-- Name: ecom_product_collections; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".ecom_product_collections ENABLE ROW LEVEL SECURITY;

--
-- Name: ecom_product_options; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".ecom_product_options ENABLE ROW LEVEL SECURITY;

--
-- Name: ecom_product_variants; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".ecom_product_variants ENABLE ROW LEVEL SECURITY;

--
-- Name: ecom_products; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".ecom_products ENABLE ROW LEVEL SECURITY;

--
-- Name: hk_activity_log; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".hk_activity_log ENABLE ROW LEVEL SECURITY;

--
-- Name: hk_pets; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".hk_pets ENABLE ROW LEVEL SECURITY;

--
-- Name: hk_staff; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".hk_staff ENABLE ROW LEVEL SECURITY;

--
-- Name: hk_subscriptions; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo".hk_subscriptions ENABLE ROW LEVEL SECURITY;

--
-- Name: hk_activity_log open_all_log; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY open_all_log ON "prj_UBbYe52dnGoo".hk_activity_log USING (true) WITH CHECK (true);


--
-- Name: hk_pets open_all_pets; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY open_all_pets ON "prj_UBbYe52dnGoo".hk_pets USING (true) WITH CHECK (true);


--
-- Name: hk_staff open_all_staff; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY open_all_staff ON "prj_UBbYe52dnGoo".hk_staff USING (true) WITH CHECK (true);


--
-- Name: hk_subscriptions open_all_subs; Type: POLICY; Schema: prj_UBbYe52dnGoo; Owner: -
--

CREATE POLICY open_all_subs ON "prj_UBbYe52dnGoo".hk_subscriptions USING (true) WITH CHECK (true);


--
-- Name: users Admin can delete all users; Type: POLICY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE POLICY "Admin can delete all users" ON "prj_UBbYe52dnGoo_auth".users FOR DELETE TO "prj_UBbYe52dnGoo_role" USING (true);


--
-- Name: identities Admin can delete identities; Type: POLICY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE POLICY "Admin can delete identities" ON "prj_UBbYe52dnGoo_auth".identities FOR DELETE TO "prj_UBbYe52dnGoo_role" USING (true);


--
-- Name: users Admin can insert users; Type: POLICY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE POLICY "Admin can insert users" ON "prj_UBbYe52dnGoo_auth".users FOR INSERT TO "prj_UBbYe52dnGoo_role" WITH CHECK (true);


--
-- Name: users Admin can update all users; Type: POLICY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE POLICY "Admin can update all users" ON "prj_UBbYe52dnGoo_auth".users FOR UPDATE TO "prj_UBbYe52dnGoo_role" USING (true);


--
-- Name: users Admin can view all users; Type: POLICY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE POLICY "Admin can view all users" ON "prj_UBbYe52dnGoo_auth".users FOR SELECT TO "prj_UBbYe52dnGoo_role" USING (true);


--
-- Name: identities Users can delete own identities; Type: POLICY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE POLICY "Users can delete own identities" ON "prj_UBbYe52dnGoo_auth".identities FOR DELETE USING ((user_id = "prj_UBbYe52dnGoo_auth".auth_uid()));


--
-- Name: users Users can delete own profile; Type: POLICY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE POLICY "Users can delete own profile" ON "prj_UBbYe52dnGoo_auth".users FOR DELETE USING ((id = "prj_UBbYe52dnGoo_auth".auth_uid()));


--
-- Name: identities Users can insert own identities; Type: POLICY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE POLICY "Users can insert own identities" ON "prj_UBbYe52dnGoo_auth".identities FOR INSERT WITH CHECK ((user_id = "prj_UBbYe52dnGoo_auth".auth_uid()));


--
-- Name: users Users can insert own profile; Type: POLICY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE POLICY "Users can insert own profile" ON "prj_UBbYe52dnGoo_auth".users FOR INSERT WITH CHECK ((id = "prj_UBbYe52dnGoo_auth".auth_uid()));


--
-- Name: identities Users can update own identities; Type: POLICY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE POLICY "Users can update own identities" ON "prj_UBbYe52dnGoo_auth".identities FOR UPDATE USING ((user_id = "prj_UBbYe52dnGoo_auth".auth_uid()));


--
-- Name: users Users can update own profile; Type: POLICY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE POLICY "Users can update own profile" ON "prj_UBbYe52dnGoo_auth".users FOR UPDATE USING ((id = "prj_UBbYe52dnGoo_auth".auth_uid()));


--
-- Name: identities Users can view own identities; Type: POLICY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE POLICY "Users can view own identities" ON "prj_UBbYe52dnGoo_auth".identities FOR SELECT USING ((user_id = "prj_UBbYe52dnGoo_auth".auth_uid()));


--
-- Name: users Users can view own profile; Type: POLICY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

CREATE POLICY "Users can view own profile" ON "prj_UBbYe52dnGoo_auth".users FOR SELECT USING ((id = "prj_UBbYe52dnGoo_auth".auth_uid()));


--
-- Name: identities; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo_auth".identities ENABLE ROW LEVEL SECURITY;

--
-- Name: users; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo_auth; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo_auth".users ENABLE ROW LEVEL SECURITY;

--
-- Name: buckets Service role can manage buckets; Type: POLICY; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

CREATE POLICY "Service role can manage buckets" ON "prj_UBbYe52dnGoo_storage".buckets USING (true);


--
-- Name: objects Service role can manage objects; Type: POLICY; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

CREATE POLICY "Service role can manage objects" ON "prj_UBbYe52dnGoo_storage".objects USING (true);


--
-- Name: buckets; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo_storage".buckets ENABLE ROW LEVEL SECURITY;

--
-- Name: objects; Type: ROW SECURITY; Schema: prj_UBbYe52dnGoo_storage; Owner: -
--

ALTER TABLE "prj_UBbYe52dnGoo_storage".objects ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--



<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quote_requests', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('company_name')->nullable();
            $table->string('email');
            $table->string('phone');
            $table->string('service_required')->nullable();
            $table->string('budget')->nullable();
            $table->text('details')->nullable();
            $table->string('attachment')->nullable();
            $table->enum('status', ['new', 'in_progress', 'quoted', 'accepted', 'rejected', 'closed'])->default('new')->index();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quote_requests');
    }
};
